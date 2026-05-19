import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getFolderImages, getFileData, DriveFile } from '../lib/drive';
import { initAuth } from '../lib/firebase';
import { Image as ImageIcon, Loader2, Sparkles, MapPin, Calendar } from 'lucide-react';

export default function LeaderGallery() {
  const [images, setImages] = useState<{ id: string; url: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(async () => {
      try {
        setLoading(true);
        const driveFiles = await getFolderImages('pictures');
        
        if (driveFiles.length === 0) {
          setError('No images found in "pictures" folder');
          setLoading(false);
          return;
        }

        // Fetch actual image data for each file
        const imagePromises = driveFiles.slice(0, 8).map(async (file) => {
          try {
            const url = await getFileData(file.id);
            return { id: file.id, url };
          } catch (e) {
            return null;
          }
        });

        const resolvedImages = (await Promise.all(imagePromises)).filter(img => img !== null) as { id: string; url: string }[];
        setImages(resolvedImages);
      } catch (err: any) {
        console.error('Leader Gallery Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, () => {
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="w-full bg-slate-950 py-4 flex items-center justify-center gap-3 border-b border-slate-900">
      <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Loading Leader Presence...</span>
    </div>
  );

  if (error || images.length === 0) return null;

  return (
    <div className="w-full bg-slate-950 overflow-hidden border-b border-slate-900 relative group" id="leader-gallery-container">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-indigo-500/5 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 py-6 lg:py-8 flex flex-col md:flex-row items-center gap-8 lg:gap-12 relative z-10">
        
        {/* Text Section */}
        <div className="flex-1 text-center md:text-left space-y-3">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center md:justify-start gap-2 text-emerald-400"
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase">Historical Archive</span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white text-xl lg:text-3xl font-serif font-black leading-tight tracking-tight"
          >
            AWAKE Leaders <span className="text-emerald-500 italic block mt-1">First Leadership Summit 2026</span>
          </motion.h2>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-1"
          >
            <div className="flex items-center gap-1.5 text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-rose-500" />
              <span className="text-[11px] font-medium">TEKAN Headquarters, Jos</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-[11px] font-medium">February 2026</span>
            </div>
          </motion.div>
        </div>

        {/* Floating Gallery Section */}
        <div className="flex-shrink-0 w-full md:w-[450px] lg:w-[600px] h-[180px] lg:h-[220px] relative overflow-visible flex items-center justify-center">
          <AnimatePresence>
            {images.map((img, idx) => (
              <motion.div
                key={img.id}
                custom={idx}
                initial={{ opacity: 0, scale: 0.8, x: 20 * (idx - images.length / 2) }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  y: [0, idx % 2 === 0 ? -15 : 15, 0],
                  x: 0,
                  rotate: [idx % 2 === 0 ? -2 : 2, idx % 2 === 0 ? 2 : -2, idx % 2 === 0 ? -2 : 2]
                }}
                transition={{
                  opacity: { duration: 0.5, delay: idx * 0.1 },
                  scale: { duration: 0.5, delay: idx * 0.1 },
                  y: {
                    repeat: Infinity,
                    duration: 4 + idx,
                    ease: "easeInOut"
                  },
                  rotate: {
                    repeat: Infinity,
                    duration: 5 + idx,
                    ease: "easeInOut"
                  }
                }}
                className={`absolute w-32 h-32 lg:w-40 lg:h-40 rounded-2xl border-2 border-white/10 shadow-2xl overflow-hidden bg-slate-900 group-hover:z-50 transition-all duration-300 hover:scale-110 hover:border-emerald-500/50`}
                style={{
                  left: `${(idx / (images.length - 1)) * 100}%`,
                  zIndex: idx,
                  marginLeft: idx === 0 ? '0' : '-80px'
                }}
              >
                <img 
                  src={img.url} 
                  alt="AWAKE Leader" 
                  className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Subtle decoration lines */}
          <div className="absolute -bottom-4 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-800 to-transparent" />
        </div>

      </div>
    </div>
  );
}
