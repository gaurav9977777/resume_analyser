'use client';

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUp, File, X, Briefcase, Building, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ResultsDashboard, { AnalysisData } from '@/components/ResultsDashboard';

const COMPANIES = ['Google', 'Amazon', 'Microsoft', 'TCS', 'Infosys', 'Accenture'];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState('Software Engineer');
  const [company, setCompany] = useState('Google');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AnalysisData | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please upload a resume first.');
      return;
    }
    
    setIsAnalyzing(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('role', role);
    formData.append('company', company);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze resume');
      }

      setResults(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setFile(null);
    setError(null);
  };

  return (
    <main className="min-h-screen px-4 py-12 md:py-20 relative selection:bg-primary/30">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background" />
      
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        {!results && (
          <div className="text-center space-y-4 animate-in slide-in-from-bottom-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4 border border-primary/20">
              <Sparkles className="w-4 h-4" />
              <span>AI-Powered ATS Scoring</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white">
              Optimize Your Resume for <br className="hidden md:block" />
              <span className="text-gradient">Top Tech Companies</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get an instant ATS compatibility score and actionable, personalized feedback tailored specifically for major MNCs like Google, Amazon, and TCS.
            </p>
          </div>
        )}

        <AnimatePresence mode="wait">
          {!results ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <Card className="glass-panel border-white/10 overflow-hidden">
                <CardContent className="p-0 flex flex-col md:flex-row">
                  {/* Left: Upload Area */}
                  <div className="flex-1 p-8 border-b md:border-b-0 md:border-r border-white/10">
                    <h3 className="text-xl font-semibold text-white mb-4">1. Upload Resume</h3>
                    
                    {!file ? (
                      <div 
                        {...getRootProps()} 
                        className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-700 hover:border-gray-500 hover:bg-white/5'}`}
                      >
                        <input {...getInputProps()} />
                        <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center">
                          <FileUp className="w-8 h-8 text-gray-400" />
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-medium text-gray-200">Click to upload or drag and drop</p>
                          <p className="text-xs text-gray-500 mt-1">PDF or DOCX (max. 5MB)</p>
                        </div>
                      </div>
                    ) : (
                      <div className="border border-gray-700 bg-gray-800/50 rounded-xl p-6 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                            <File className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-200 line-clamp-1">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setFile(null)} className="text-gray-400 hover:text-red-400">
                          <X className="w-5 h-5" />
                        </Button>
                      </div>
                    )}
                    {error && (
                      <p className="text-sm text-red-400 mt-4 bg-red-400/10 p-3 rounded-md border border-red-400/20">{error}</p>
                    )}
                  </div>

                  {/* Right: Selectors */}
                  <div className="w-full md:w-80 p-8 bg-black/20 flex flex-col justify-between">
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-primary" /> Target Role
                        </label>
                        <input 
                          type="text" 
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                          placeholder="e.g. Software Engineer"
                        />
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                          <Building className="w-4 h-4 text-primary" /> Target Company
                        </label>
                        <select 
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none appearance-none"
                        >
                          {COMPANIES.map(c => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <Button 
                      size="lg" 
                      className="w-full mt-8 gap-2 bg-primary hover:bg-primary/90 text-white font-semibold"
                      disabled={!file || isAnalyzing}
                      onClick={handleAnalyze}
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" /> Analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" /> Generate Analysis
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <ResultsDashboard data={results} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
