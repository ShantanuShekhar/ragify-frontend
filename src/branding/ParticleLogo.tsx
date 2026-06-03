import { useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'

interface Vector2D {
  x: number
  y: number
}

interface ParticleLogoProps {
  size: number
  className?: string
  interactive?: boolean
  particleCount?: number
}

class Particle {
  pos: Vector2D = { x: 0, y: 0 }
  vel: Vector2D = { x: 0, y: 0 }
  target: Vector2D = { x: 0, y: 0 }
  closeEnoughTarget = 60
  maxSpeed = 2.2
  maxForce = 0.18
  radius = 1.8
  isKilled = false
  alpha = 0.85
  hue = 260

  constructor(x: number, y: number, targetX: number, targetY: number, hue: number) {
    this.pos = { x, y }
    this.target = { x: targetX, y: targetY }
    this.hue = hue
  }

  private seek(): Vector2D {
    const desired = {
      x: this.target.x - this.pos.x,
      y: this.target.y - this.pos.y,
    }
    const dist = Math.hypot(desired.x, desired.y) || 1
    desired.x = (desired.x / dist) * this.maxSpeed
    desired.y = (desired.y / dist) * this.maxSpeed
    return {
      x: desired.x - this.vel.x,
      y: desired.y - this.vel.y,
    }
  }

  private limitForce(force: Vector2D): Vector2D {
    const mag = Math.hypot(force.x, force.y)
    if (mag > this.maxForce) {
      return {
        x: (force.x / mag) * this.maxForce,
        y: (force.y / mag) * this.maxForce,
      }
    }
    return force
  }

  move(mouse: Vector2D | null, w: number, h: number) {
    if (this.isKilled) return

    let proximityMult = 1
    const dist = Math.hypot(this.pos.x - this.target.x, this.pos.y - this.target.y)
    if (dist < this.closeEnoughTarget) {
      proximityMult = dist / this.closeEnoughTarget
    }

    const steer = this.limitForce(this.seek())
    this.vel.x += steer.x * proximityMult
    this.vel.y += steer.y * proximityMult

    if (mouse) {
      const dx = this.pos.x - mouse.x
      const dy = this.pos.y - mouse.y
      const d = Math.hypot(dx, dy)
      if (d < 80 && d > 0) {
        const repulse = (80 - d) / 80
        this.vel.x += (dx / d) * repulse * 0.8
        this.vel.y += (dy / d) * repulse * 0.8
      }
    }

    const speed = Math.hypot(this.vel.x, this.vel.y)
    if (speed > this.maxSpeed) {
      this.vel.x = (this.vel.x / speed) * this.maxSpeed
      this.vel.y = (this.vel.y / speed) * this.maxSpeed
    }

    this.pos.x += this.vel.x
    this.pos.y += this.vel.y

    this.pos.x = Math.max(2, Math.min(w - 2, this.pos.x))
    this.pos.y = Math.max(2, Math.min(h - 2, this.pos.y))
  }

  draw(ctx: CanvasRenderingContext2D, dpr: number) {
    if (this.isKilled) return
    const r = this.radius * dpr
    const g = ctx.createRadialGradient(
      this.pos.x * dpr,
      this.pos.y * dpr,
      0,
      this.pos.x * dpr,
      this.pos.y * dpr,
      r * 2.5
    )
    g.addColorStop(0, `hsla(${this.hue}, 90%, 75%, ${this.alpha})`)
    g.addColorStop(0.5, `hsla(${this.hue + 30}, 85%, 60%, ${this.alpha * 0.6})`)
    g.addColorStop(1, 'transparent')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(this.pos.x * dpr, this.pos.y * dpr, r * 2, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = `hsla(${this.hue}, 95%, 88%, ${this.alpha})`
    ctx.beginPath()
    ctx.arc(this.pos.x * dpr, this.pos.y * dpr, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function buildTargets(size: number): Vector2D[] {
  const c = size / 2
  const r = size * 0.32
  const nodes: Vector2D[] = [{ x: c, y: c }]
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6
    nodes.push({ x: c + Math.cos(a) * r, y: c + Math.sin(a) * r })
  }
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    nodes.push({ x: c + Math.cos(a) * r * 0.55, y: c + Math.sin(a) * r * 0.55 })
  }
  return nodes
}

export function ParticleLogo({
  size,
  className,
  interactive = true,
  particleCount = 48,
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef<Vector2D | null>(null)
  const particlesRef = useRef<Particle[]>([])
  const frameRef = useRef<number>()

  const initParticles = useCallback(() => {
    const targets = buildTargets(size)
    const particles: Particle[] = []
    for (let i = 0; i < particleCount; i++) {
      const target = targets[i % targets.length]
      const angle = Math.random() * Math.PI * 2
      const dist = size * (0.2 + Math.random() * 0.35)
      const x = size / 2 + Math.cos(angle) * dist
      const y = size / 2 + Math.sin(angle) * dist
      const hue = 250 + (i / particleCount) * 80
      particles.push(new Particle(x, y, target.x, target.y, hue))
    }
    particlesRef.current = particles
  }, [size, particleCount])

  useEffect(() => {
    initParticles()
  }, [initParticles])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current
      const mouse = mouseRef.current

      for (const p of particles) {
        p.move(mouse, size, size)
      }

      // Connection lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i]
          const b = particles[j]
          const d = Math.hypot(a.pos.x - b.pos.x, a.pos.y - b.pos.y)
          if (d < size * 0.35) {
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.12 * (1 - d / (size * 0.35))})`
            ctx.lineWidth = dpr * 0.6
            ctx.beginPath()
            ctx.moveTo(a.pos.x * dpr, a.pos.y * dpr)
            ctx.lineTo(b.pos.x * dpr, b.pos.y * dpr)
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        p.draw(ctx, dpr)
      }

      frameRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [size])

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive) return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handleLeave = () => {
    mouseRef.current = null
  }

  return (
    <canvas
      ref={canvasRef}
      className={cn('gpu-accelerated', className)}
      style={{ width: size, height: size }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-hidden
    />
  )
}
