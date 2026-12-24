import React, { useState } from 'react';
import { MARKET_TREND_INSIGHTS } from '../data/marketTrends';
import { TrendingUp, Activity, Zap, Layers, Compass, BarChart3, Filter } from 'lucide-react';

export const MarketTrendsView: React.FC = () => {
  const [activeMetric, setActiveMetric] = useState<'growthRate' | 'enterpriseAdoption'>('growthRate');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(MARKET_TREND_INSIGHTS.map((item) => item.category)))];

  const filteredInsights = selectedCategory === 'All'
    ? MARKET_TREND_INSIGHTS
    : MARKET_TREND_INSIGHTS.filter((item) => item.category === selectedCategory);

  const maxMetricValue = Math.max(
    ...filteredInsights.map((i) => (activeMetric === 'growthRate' ? i.growthRate : i.enterpriseAdoption)),
    100
  );

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold tracking-wide uppercase mb-2">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Global Labor Analytics & Benchmarks · 2025–2026</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Current Industry Demand & Emerging Market Shifts
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl leading-relaxed">
              Synthesized hiring volume signals, cloud infrastructure migrations, and enterprise skill premiums.
              Benchmark your trajectory against validated high-velocity market transitions.
            </p>
          </div>

          <div className="flex items-center gap-6 p-3.5 bg-[#171d2b] border border-slate-800 rounded-xl shrink-0">
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Dataset Benchmark</span>
              <span className="text-xs font-bold text-white font-mono">October 2026</span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <div>
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Signals Monitored</span>
              <span className="text-xs font-bold text-cyan-400 font-mono">240,000+ Postings</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Data Analytics & Bar Chart Section */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-800/80 gap-4">
          <div>
            <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider block">
              Comparative Velocity Visualization
            </span>
            <h3 className="text-base font-bold text-white mt-0.5 tracking-tight flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              <span>Technology Trajectory & Adoption Benchmark</span>
            </h3>
          </div>

          {/* Controls: Metric Switcher & Category Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-[#171d2b] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveMetric('growthRate')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  activeMetric === 'growthRate'
                    ? 'bg-cyan-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                YoY Growth (% Rate)
              </button>
              <button
                type="button"
                onClick={() => setActiveMetric('enterpriseAdoption')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  activeMetric === 'enterpriseAdoption'
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Adoption Rate (% Market)
              </button>
            </div>

            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#171d2b] border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 pr-8 focus:outline-none focus:border-cyan-400 cursor-pointer appearance-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
              <Filter className="w-3 h-3 text-slate-400 absolute right-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Dynamic Horizontal Visual Bar Chart */}
        <div className="pt-6 space-y-4">
          {filteredInsights.map((item, idx) => {
            const rawVal = activeMetric === 'growthRate' ? item.growthRate : item.enterpriseAdoption;
            const percentWidth = Math.min(100, Math.round((rawVal / maxMetricValue) * 100));
            const isViolet = idx % 2 === 0;

            return (
              <div key={item.technology} className="group">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs mb-1.5 gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {item.technology}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">({item.category})</span>
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
                    <span className="text-slate-400">Velocity: <strong className="text-slate-200">{item.hiringVelocity}</strong></span>
                    <span className={activeMetric === 'growthRate' ? 'text-cyan-400 font-bold' : 'text-sky-400 font-bold'}>
                      {activeMetric === 'growthRate' ? `+${rawVal}% YoY` : `${rawVal}% Enterprise`}
                    </span>
                  </div>
                </div>

                {/* Progress Visual Bar */}
                <div className="w-full bg-[#161c28] h-3 rounded-full overflow-hidden border border-slate-800 flex items-center p-0.5">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      isViolet
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-400 shadow-sm shadow-cyan-500/30'
                        : 'bg-gradient-to-r from-cyan-500 to-cyan-300 shadow-sm shadow-cyan-400/50'
                    }`}
                    style={{ width: `${Math.max(5, percentWidth)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid of Key Market Drivers Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MARKET_TREND_INSIGHTS.map((item, index) => {
          return (
            <div
              key={index}
              className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 hover:border-cyan-500/40 transition-colors shadow-lg group"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider">
                  {item.category}
                </span>
                <span className="text-xs font-mono font-bold text-cyan-400 tabular-nums bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded">
                  +{item.growthRate}% YoY
                </span>
              </div>

              <h3 className="text-sm font-bold text-white mt-2.5 leading-snug group-hover:text-cyan-300 transition-colors">
                {item.technology}
              </h3>

              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {item.summary}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs font-mono tabular-nums">
                <div className="bg-[#161c28] p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Enterprise Adoption</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="font-bold text-white text-sm">{item.enterpriseAdoption}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-cyan-400 h-1 rounded-full" style={{ width: `${item.enterpriseAdoption}%` }} />
                  </div>
                </div>

                <div className="bg-[#161c28] p-2.5 rounded-lg border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-sans">Salary Premium</span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="font-bold text-emerald-400 text-sm">{item.salaryPremium}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block mt-1 font-sans">Comp delta</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/60">
                <span>Velocity: <strong className="text-white font-medium">{item.hiringVelocity}</strong></span>
                <span className="text-sky-400 font-semibold">{item.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Macro Industry Observations Card */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-xl">
        <h3 className="text-sm sm:text-base font-bold text-white mb-4 tracking-tight flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Key Structural Observations for Technical Leadership</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400 leading-relaxed">
          <div className="p-4 bg-[#141a27] border border-slate-800 rounded-xl">
            <h4 className="font-bold text-white text-xs mb-1.5 text-cyan-300">
              01. The Compound Systems Shift
            </h4>
            <p>
              Standalone prompt engineering has commoditized. High market demand has migrated toward compound AI systems:
              vector databases, deterministic evaluation pipelines, tool routing, and latency-optimized serving.
            </p>
          </div>
          <div className="p-4 bg-[#141a27] border border-slate-800 rounded-xl">
            <h4 className="font-bold text-xs mb-1.5 text-sky-300">
              02. Cloud Cost & Reliability Dominance
            </h4>
            <p>
              FinOps and platform engineering teams now prioritize automated reproducible IaC (Terraform) and deep observability
              (OpenTelemetry/Prometheus) to prevent unmonitored compute drift.
            </p>
          </div>
          <div className="p-4 bg-[#141a27] border border-slate-800 rounded-xl">
            <h4 className="font-bold text-white text-xs mb-1.5 text-cyan-300">
              03. Full-Stack Type Safety
            </h4>
            <p>
              Organizations demand end-to-end typed contracts: TypeScript frontends connected directly to schema-driven backends
              (Zod, OpenAPI, tRPC, PostgreSQL) with minimal runtime ambiguity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
