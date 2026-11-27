import React, { useEffect, useState } from 'react';
import { fetchApi } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency } from '../lib/utils';

type PredictionData = {
  analysis: string;
  prediction: string;
  recommendations: string[];
  predictedTotal: number;
};

export default function Predictions() {
  const { user } = useAuth();
  const [predictionData, setPredictionData] = useState<PredictionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadPredictions = async (forceRefresh = false) => {
    setIsLoading(true);
    try {
      const data = await fetchApi(`/predictions${forceRefresh ? '?refresh=true' : ''}`);
      setPredictionData(data);
    } catch (error) {
      console.error("Failed to load predictions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPredictions();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h2 className="font-headline-xl text-headline-xl text-on-surface mb-2">AI Predictions</h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Intelligent analysis and forecasting of your financial trajectory.</p>
        </div>
        <button 
          onClick={() => loadPredictions(true)}
          disabled={isLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 transition-colors font-label-md text-label-md disabled:opacity-50"
        >
          <span className={`material-symbols-outlined text-[18px] ${isLoading ? 'animate-spin' : ''}`}>sync</span>
          Regenerate Predictions
        </button>
      </div>

      {isLoading ? (
        <div className="glass-panel rounded-xl p-10 flex flex-col items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-primary text-4xl mb-4">memory</span>
          <p className="text-on-surface-variant animate-pulse">VaultIQ is analyzing your spending patterns...</p>
        </div>
      ) : predictionData ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">

          <div className="col-span-12 xl:col-span-8 flex flex-col gap-gutter">
            <div className="glass-panel rounded-xl p-6 relative overflow-hidden ai-glow border-primary/30">
              <div className="absolute inset-0 metric-gradient opacity-50"></div>
              <div className="relative z-10">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">analytics</span>
                  Current Month Analysis
                </h3>
                <p className="text-on-surface-variant leading-relaxed text-body-md">
                  {predictionData.analysis}
                </p>
              </div>
            </div>

            <div className="glass-panel rounded-xl p-6 relative overflow-hidden border-secondary/30">
              <div className="relative z-10">
                <h3 className="font-headline-md text-headline-md text-on-surface mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary">trending_flat</span>
                  Next Month Forecast
                </h3>
                <p className="text-on-surface-variant leading-relaxed text-body-md mb-6">
                  {predictionData.prediction}
                </p>

                <div className="flex items-end justify-between bg-surface-container-highest p-4 rounded-lg border border-white/5">
                  <div>
                    <p className="text-label-md text-on-surface-variant mb-1 uppercase tracking-wider">Estimated Total Spend</p>
                    <p className="text-headline-lg text-on-surface text-3xl font-bold tracking-tight">
                      {formatCurrency(Number(predictionData.predictedTotal || 0), user?.currency)}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">payments</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-12 xl:col-span-4 flex flex-col gap-gutter">
            <div className="glass-panel rounded-xl p-6 flex-1 border-t-4 border-t-amber-500">
              <h3 className="font-headline-md text-headline-md text-on-surface mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">tips_and_updates</span>
                Actionable Advice
              </h3>
              
              <ul className="space-y-4">
                {predictionData.recommendations.map((rec, index) => (
                  <li key={index} className="flex gap-3">
                    <span className="shrink-0 mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/10 text-amber-500 font-bold text-xs">
                      {index + 1}
                    </span>
                    <p className="text-on-surface-variant text-body-md leading-snug">
                      {rec}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-xl p-10 text-center">
          <span className="material-symbols-outlined text-6xl text-error mb-4">error</span>
          <h3 className="font-headline-md text-on-surface mb-2">Prediction Failed</h3>
          <p className="text-on-surface-variant">We couldn't generate a prediction at this time. Please try again later.</p>
        </div>
      )}
    </div>
  );
}
