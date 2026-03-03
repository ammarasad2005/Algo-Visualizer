import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Dna, Search, ArrowRight, Zap, BookOpen, FlaskConical, GitCompare } from 'lucide-react';

// ─── Particle Background ───────────────────────────────────────────────────

const ParticleBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Array<{
      x: number; y: number; vx: number; vy: number;
      r: number; color: string; alpha: number;
    }> = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 1,
      color: Math.random() > 0.5 ? '#4cc9f0' : '#f72585',
      alpha: Math.random() * 0.5 + 0.1,
    }));

    let raf: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Draw connections between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = '#4cc9f0';
            ctx.globalAlpha = (1 - dist / 120) * 0.15;
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    />
  );
};

// ─── HomePage ──────────────────────────────────────────────────────────────

const categories = [
  {
    to: '/genetic-algorithms',
    icon: <Dna size={28} />,
    title: 'Genetic Algorithms',
    description:
      'Explore evolutionary optimization: OneMax, TSP, function optimization, and knapsack problems with all selection/crossover/mutation operators.',
    color: 'from-accent to-cyan-400',
    badge: '11 algorithms',
  },
  {
    to: '/informed-search',
    icon: <Search size={28} />,
    title: 'Informed Search',
    description:
      'Visualize A*, Greedy Best-First, IDA*, Weighted A*, Beam Search, Hill Climbing, and Simulated Annealing on interactive grids.',
    color: 'from-accent-alt to-purple-500',
    badge: '7 algorithms',
  },
];

const features = [
  {
    icon: <Zap size={20} className="text-accent" />,
    title: 'Real-time Visualization',
    desc: 'Step through every algorithm phase with live metrics and animated transitions.',
  },
  {
    icon: <FlaskConical size={20} className="text-accent-alt" />,
    title: 'Interactive Playground',
    desc: 'Write custom fitness functions and heuristics in the Monaco code editor.',
  },
  {
    icon: <GitCompare size={20} className="text-green-400" />,
    title: 'Side-by-Side Comparison',
    desc: 'Compare multiple algorithms with synchronized playback and performance metrics.',
  },
  {
    icon: <BookOpen size={20} className="text-yellow-400" />,
    title: 'In-Depth Tutorials',
    desc: '7 tutorials from beginner to advanced with inline visualizations and quizzes.',
  },
];

const HomePage: React.FC = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Hero */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center px-4 text-center overflow-hidden grid-bg">
        <ParticleBackground />
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-sm">
            <Zap size={14} />
            Interactive Algorithm Visualization Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            <span className="text-gradient">EvoSearch</span>
            <br />
            <span className="text-text-primary">Lab</span>
          </h1>
          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
            The definitive interactive platform for understanding{' '}
            <strong className="text-accent">Genetic Algorithms</strong> and{' '}
            <strong className="text-accent-alt">Informed Search Algorithms</strong> through
            rich, step-by-step animations and deep explanatory content.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/genetic-algorithms"
              className="btn-primary px-6 py-3 text-base flex items-center gap-2"
            >
              <Dna size={18} />
              Explore Genetic Algorithms
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/informed-search"
              className="btn-secondary px-6 py-3 text-base flex items-center gap-2"
            >
              <Search size={18} />
              Explore Search Algorithms
            </Link>
          </div>
        </div>
      </section>

      {/* Algorithm Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-text-primary mb-3">Algorithm Categories</h2>
          <p className="text-text-secondary">
            Explore two families of AI algorithms through interactive visualizations
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map(cat => (
            <Link
              key={cat.to}
              to={cat.to}
              className="group card hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/10"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-background flex-shrink-0 group-hover:scale-110 transition-transform`}
                >
                  {cat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold text-text-primary">{cat.title}</h3>
                    <span className="badge-accent text-xs">{cat.badge}</span>
                  </div>
                  <p className="text-text-secondary text-sm leading-relaxed">{cat.description}</p>
                </div>
                <ArrowRight
                  size={18}
                  className="text-text-secondary group-hover:text-accent group-hover:translate-x-1 transition-all flex-shrink-0 mt-1"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-surface/30 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-text-primary mb-3">Why EvoSearch Lab?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-surface-hover flex items-center justify-center mx-auto">
                  {f.icon}
                </div>
                <h3 className="font-semibold text-text-primary">{f.title}</h3>
                <p className="text-text-secondary text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-text-primary mb-3">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: '01', title: 'Choose an Algorithm', desc: 'Select from 18+ algorithms across genetic algorithms and informed search.' },
            { step: '02', title: 'Configure Parameters', desc: 'Adjust population size, mutation rate, heuristics, and more in real-time.' },
            { step: '03', title: 'Watch & Learn', desc: 'Step through each phase with explanations, pseudocode, and live metrics.' },
          ].map(s => (
            <div key={s.step} className="card text-center space-y-3">
              <div className="text-4xl font-bold text-gradient">{s.step}</div>
              <h3 className="font-semibold text-text-primary">{s.title}</h3>
              <p className="text-text-secondary text-sm">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="text-center py-16 px-4">
        <h2 className="text-3xl font-bold text-text-primary mb-4">Ready to Explore?</h2>
        <p className="text-text-secondary mb-8 max-w-xl mx-auto">
          Start with our guided tutorials or dive straight into the visualizations.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/learn" className="btn-primary px-6 py-3 flex items-center gap-2">
            <BookOpen size={18} />
            Start Learning
          </Link>
          <Link to="/playground" className="btn-secondary px-6 py-3 flex items-center gap-2">
            <FlaskConical size={18} />
            Open Playground
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
