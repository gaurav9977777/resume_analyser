'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Lightbulb, Briefcase, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface AnalysisData {
  score: number;
  breakdown: {
    keywordRelevance: number;
    skillsAlignment: number;
    formatReadability: number;
  };
  matchedKeywords: string[];
  missingKeywords: string[];
  feedback: {
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    recommendedRoles: string[];
  } | null;
}

export default function ResultsDashboard({ data, onReset }: { data: AnalysisData; onReset: () => void }) {
  const chartData = [
    { subject: 'Keywords', A: data.breakdown.keywordRelevance, fullMark: 100 },
    { subject: 'Skills', A: data.breakdown.skillsAlignment, fullMark: 100 },
    { subject: 'Format', A: data.breakdown.formatReadability, fullMark: 100 },
  ];

  const barData = [
    { name: 'Keywords', score: data.breakdown.keywordRelevance },
    { name: 'Skills', score: data.breakdown.skillsAlignment },
    { name: 'Format', score: data.breakdown.formatReadability },
  ];

  const getColor = (score: number) => {
    if (score >= 80) return '#22c55e'; // green-500
    if (score >= 50) return '#eab308'; // yellow-500
    return '#ef4444'; // red-500
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 pb-16">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white">Analysis Results</h2>
          <p className="text-muted-foreground">Here is the detailed breakdown of your resume for the target role.</p>
        </div>
        <Button onClick={onReset} variant="outline" className="gap-2">
          <RefreshCcw className="w-4 h-4" /> Analyze Another
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Overall Score Gauge */}
        <Card className="glass-panel col-span-1 flex flex-col items-center justify-center py-8">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-lg text-gray-300">Overall ATS Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
              className="relative w-48 h-48 rounded-full border-8 border-gray-800 flex items-center justify-center overflow-hidden"
              style={{
                background: `conic-gradient(${getColor(data.score)} ${data.score * 3.6}deg, transparent 0deg)`
              }}
            >
              <div className="absolute w-40 h-40 bg-background rounded-full flex flex-col items-center justify-center">
                <span className="text-5xl font-black" style={{ color: getColor(data.score) }}>
                  {data.score}
                </span>
                <span className="text-xs text-muted-foreground mt-1">out of 100</span>
              </div>
            </motion.div>
          </CardContent>
        </Card>

        {/* Radar Chart Breakdown */}
        <Card className="glass-panel col-span-1 lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-gray-300">Score Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="A" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.4} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Keywords Matched */}
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-400">
              <CheckCircle2 className="w-5 h-5" /> Matched Keywords
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {data.matchedKeywords.length > 0 ? data.matchedKeywords.map((kw, i) => (
              <span key={i} className="px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-full capitalize">
                {kw}
              </span>
            )) : <p className="text-muted-foreground text-sm">No critical keywords matched.</p>}
          </CardContent>
        </Card>

        {/* Keywords Missing */}
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-400">
              <XCircle className="w-5 h-5" /> Missing Keywords
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
             {data.missingKeywords.length > 0 ? data.missingKeywords.map((kw, i) => (
              <span key={i} className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-full capitalize">
                {kw}
              </span>
            )) : <p className="text-muted-foreground text-sm">You matched all critical keywords!</p>}
          </CardContent>
        </Card>
      </div>

      {/* AI Feedback */}
      {data.feedback && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold tracking-tight text-white mt-8">AI Expert Feedback</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <Card className="glass-panel border-l-4 border-l-blue-500">
              <CardHeader>
                <CardTitle className="text-lg text-blue-400">Key Strengths</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {data.feedback.strengths.map((str, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-blue-500 mt-0.5">•</span> {str}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="glass-panel border-l-4 border-l-orange-500">
              <CardHeader>
                <CardTitle className="text-lg text-orange-400">Areas for Improvement</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {data.feedback.weaknesses.map((weak, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-2">
                      <span className="text-orange-500 mt-0.5">•</span> {weak}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            
            <Card className="glass-panel border-l-4 border-l-purple-500 md:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg text-purple-400 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" /> Actionable Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {data.feedback.suggestions.map((sugg, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-start gap-3 bg-white/5 p-3 rounded-lg">
                      <div className="bg-purple-500/20 text-purple-400 w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold">
                        {i + 1}
                      </div>
                      <span className="mt-0.5">{sugg}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="glass-panel md:col-span-2 border-t-4 border-t-emerald-500">
              <CardHeader>
                <CardTitle className="text-lg text-emerald-400 flex items-center gap-2">
                  <Briefcase className="w-5 h-5" /> Recommended Alternate Roles
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                {data.feedback.recommendedRoles.map((role, i) => (
                  <div key={i} className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-lg">
                    {role}
                  </div>
                ))}
              </CardContent>
            </Card>

          </div>
        </div>
      )}
    </div>
  );
}
