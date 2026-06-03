import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  Upload,
  MessageSquare,
  Zap,
  Shield,
  Sparkles,
  ArrowRight,
  FileText,
  Brain,
  Search,
} from 'lucide-react'
import { RagifyLogo } from '@/branding/RagifyLogo'
import { GlowingButton } from '@/components/GlowingButton'
import { NeuralBackground } from '@/motion/NeuralBackground'
import { Button } from '@/components/ui/button'
import { staggerContainer, staggerItem } from '@/animations/variants'
import { useTheme } from '@/hooks/useTheme'
import { Moon, Sun } from 'lucide-react'

const features = [
  {
    icon: Upload,
    title: 'Smart PDF Upload',
    description: 'Drag and drop PDFs with real-time processing and multi-document support.',
  },
  {
    icon: MessageSquare,
    title: 'AI Chat Interface',
    description: 'ChatGPT-style conversations with streaming responses and source citations.',
  },
  {
    icon: Brain,
    title: 'Neural Understanding',
    description: 'Deep document comprehension powered by advanced RAG technology.',
  },
  {
    icon: Search,
    title: 'Precise Citations',
    description: 'Every answer linked to exact page references in your documents.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Optimized retrieval and generation for instant, accurate responses.',
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Your documents stay private with enterprise-grade security.',
  },
]

const glassCards = [
  { label: 'Documents Processed', value: '10K+', delay: 0 },
  { label: 'Avg Response Time', value: '<2s', delay: 0.1 },
  { label: 'Accuracy Rate', value: '98%', delay: 0.2 },
]

export function LandingPage() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0])
  const heroY = useTransform(scrollY, [0, 400], [0, -80])

  return (
    <div className="relative min-h-screen bg-ragify-black overflow-hidden">
      <NeuralBackground />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <RagifyLogo size="md" variant="full" />
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" onClick={() => navigate('/')}>
            Sign in
          </Button>
          <GlowingButton onClick={() => navigate('/')}>
            Get Started <ArrowRight className="h-4 w-4" />
          </GlowingButton>
        </div>
      </nav>

      {/* Hero */}
      <motion.section
        style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 flex flex-col items-center justify-center px-6 pt-20 pb-32 text-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-8"
        >
          <RagifyLogo size="xl" variant="splash" showText={false} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          <h1 className="text-5xl sm:text-7xl font-bold tracking-tight mb-6">
            <span className="neon-text">Chat with</span>
            <br />
            <span className="text-foreground">your PDFs</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-muted-foreground mb-10">
            Ragify transforms your documents into intelligent conversations.
            Upload PDFs, ask questions, get cited answers — powered by AI.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <GlowingButton onClick={() => navigate('/')}>
            <Sparkles className="h-4 w-4" />
            Start Chatting Free
          </GlowingButton>
          <Button
            variant="glass"
            size="lg"
            className="rounded-xl px-8"
            onClick={() => {
              document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            See Features
          </Button>
        </motion.div>

        {/* Floating glass cards */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl w-full"
        >
          {glassCards.map((card) => (
            <motion.div
              key={card.label}
              variants={staggerItem}
              className="glass-card p-6 text-center"
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              <p className="text-3xl font-bold neon-text mb-1">{card.value}</p>
              <p className="text-sm text-muted-foreground">{card.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* Features */}
      <section id="features" className="relative z-10 px-6 py-24 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Everything you need for <span className="neon-text">PDF intelligence</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            A complete AI workspace for document understanding, built for professionals.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={staggerItem}
              className="glass-card p-6 group cursor-default"
              whileHover={{ scale: 1.02, y: -4 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-ragify-purple/20 group-hover:bg-ragify-purple/30 transition-colors">
                <feature.icon className="h-6 w-6 text-ragify-purple" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto text-center glass-card p-12 gradient-border"
        >
          <FileText className="h-12 w-12 text-ragify-purple mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Ready to transform your documents?</h2>
          <p className="text-muted-foreground mb-8">
            Join thousands using Ragify to unlock insights from their PDFs.
          </p>
          <GlowingButton onClick={() => navigate('/')}>
            Launch Ragify <ArrowRight className="h-4 w-4" />
          </GlowingButton>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <RagifyLogo size="sm" variant="full" />
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Ragify. AI-powered PDF intelligence.
          </p>
        </div>
      </footer>
    </div>
  )
}
