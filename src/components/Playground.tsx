import * as React from 'react';
import { useState, useEffect, useRef, FC } from 'react';
import { Play, RotateCcw, X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PlaygroundProps {
  code: string;
  language: string;
  onClose: () => void;
}

export const Playground: FC<PlaygroundProps> = ({ code: initialCode, language, onClose }) => {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const isWebCode = ['html', 'css', 'javascript', 'js', 'jsx', 'tsx'].includes(language.toLowerCase());

  useEffect(() => {
    if (isWebCode) {
      runWebCode();
    }
  }, [code]);

  const runWebCode = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;

    let html = '';
    let css = '';
    let js = '';

    if (language.toLowerCase() === 'html') {
      html = code;
    } else if (language.toLowerCase() === 'css') {
      css = `<style>${code}</style>`;
    } else if (['javascript', 'js'].includes(language.toLowerCase())) {
      js = `<script>${code}<\/script>`;
    }

    const fullContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { 
              font-family: sans-serif; 
              margin: 0; 
              padding: 20px; 
              background: #fff;
              color: #333;
            }
          </style>
          ${language === 'css' ? css : ''}
        </head>
        <body>
          ${language === 'html' ? html : ''}
          ${language === 'js' || language === 'javascript' ? js : ''}
          ${(language !== 'html' && language !== 'css' && language !== 'js' && language !== 'javascript') ? `<code>${code}</code>` : ''}
        </body>
      </html>
    `;

    doc.open();
    doc.write(fullContent);
    doc.close();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-4 md:inset-10 z-[60] bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden"
    >
      <header className="flex items-center justify-between p-4 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <Play size={18} className="text-emerald-500" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest">Interactive Playground</h3>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{language} Engine Active</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setCode(initialCode)}
            className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
            title="Reset Code"
          >
            <RotateCcw size={18} />
          </button>
          <button 
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white hover:bg-red-500/10 rounded-lg transition-all"
          >
            <X size={18} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Editor */}
        <div className="flex-1 border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col">
          <div className="bg-zinc-900/30 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Editor</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="flex-1 bg-transparent p-6 font-mono text-sm resize-none outline-none text-zinc-300 custom-scrollbar"
            spellCheck={false}
          />
        </div>

        {/* Preview */}
        <div className="flex-1 bg-zinc-900/10 flex flex-col">
          <div className="bg-zinc-900/30 px-4 py-2 border-b border-zinc-800 flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Preview</span>
          </div>
          <div className="flex-1 bg-white overflow-hidden relative">
            <iframe
              ref={iframeRef}
              title="Interactive Preview"
              className="w-full h-full border-none"
              sandbox="allow-scripts"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
