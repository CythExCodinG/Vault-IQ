import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";
import { getSession } from "@auth/express";
import { authConfig } from "../routes/auth";


export async function registerUser(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name: name || email.split("@")[0],
        email,
        password: hashedPassword,
      },
    });

    res.status(201).json({
      message: "Account created successfully",
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (error: any) {
    console.error("Registration Error:", error);
    res
      .status(500)
      .json({ error: "Failed to create account", details: error.message });
  }
}

/**
 * GET /api/account/google-linked
 * Checks if the authenticated user has a linked Google account.
 */
export async function checkGoogleLinked(req: Request, res: Response) {
  try {
    const session = await getSession(req, authConfig);
    if (!session?.user?.id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const googleAccount = await prisma.account.findFirst({
      where: {
        userId: session.user.id,
        provider: "google",
      },
    });

    res.json({ linked: !!googleAccount });
  } catch (error: any) {
    console.error("Google Link Check Error:", error);
    res.status(500).json({ error: "Failed to check Google link status" });
  }
}
