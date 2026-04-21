import * as React from 'react';
import { useState, useEffect, FC } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy, Play, Sparkles } from 'lucide-react';
import { Playground } from './Playground';
import { AnimatePresence } from 'framer-motion';
import { aiService } from '../services/gemini';

interface CodeBlockProps {
  language: string;
  value: string;
}

export const CodeBlock: FC<CodeBlockProps> = ({ language, value }) => {
  const [copied, setCopied] = useState(false);
  const [showPlayground, setShowPlayground] = useState(false);

  useEffect(() => {
    // Automatically add code snippets to AI memory for context awareness
    if (value.length > 20) {
      aiService.addProjectMemory(`[SHARED CODE - ${language.toUpperCase()}]:\n${value.substring(0, 500)}${value.length > 500 ? '...' : ''}`);
    }
  }, [value, language]);

  const onCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isRunnable = ['html', 'css', 'javascript', 'js', 'jsx', 'tsx'].includes(language.toLowerCase());

  return (
    <>
      <div className="relative group my-4 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
        <div className="flex items-center justify-between px-4 py-2 bg-zinc-900 border-bottom border-zinc-800">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
              {language || 'text'}
            </span>
            <div className="flex items-center gap-1.5 px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
              <Sparkles size={10} className="text-emerald-500" />
              <span className="text-[8px] font-black uppercase text-emerald-500 tracking-tighter">Memorized</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isRunnable && (
              <button
                onClick={() => setShowPlayground(true)}
                className="flex items-center gap-2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest bg-emerald-600 hover:bg-emerald-500 text-white rounded-md transition-all shadow-lg shadow-emerald-900/20"
              >
                <Play size={10} fill="currentColor" />
                Run
              </button>
            )}
            <button
              onClick={onCopy}
              className="p-1.5 rounded-md hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-zinc-100"
              title="Copy code"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            </button>
          </div>
        </div>
        <div className="p-0 overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            padding: '1rem',
            fontSize: '0.875rem',
            backgroundColor: 'transparent',
          }}
          codeTagProps={{
            style: {
              fontFamily: '"JetBrains Mono", monospace',
            },
          }}
        >
          {value}
        </SyntaxHighlighter>
      </div>
    </div>
    <AnimatePresence>
      {showPlayground && (
        <Playground 
          code={value} 
          language={language} 
          onClose={() => setShowPlayground(false)} 
        />
      )}
    </AnimatePresence>
  </>
);
};
