import { useEffect, useRef, useState } from 'react'

interface AnimatedGradientProps {
  children: React.ReactNode
  className?: string
}

export default function AnimatedGradient({ children, className = '' }: AnimatedGradientProps) {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [animatedPosition, setAnimatedPosition] = useState({ x: 0, y: 0 })
  const animationRef = useRef<number>()

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      const { clientX, clientY } = event
      const { innerWidth, innerHeight } = window
      
      // Convert to percentage coordinates
      const x = (clientX / innerWidth) * 100
      const y = (clientY / innerHeight) * 100
      
      setMousePosition({ x, y })
    }

    const animateGradient = () => {
      setAnimatedPosition(prev => {
        const dx = mousePosition.x - prev.x
        const dy = mousePosition.y - prev.y
        
        // Smooth interpolation with delay
        const newX = prev.x + dx * 0.02
        const newY = prev.y + dy * 0.02
        
        return { x: newX, y: newY }
      })
      
      animationRef.current = requestAnimationFrame(animateGradient)
    }

    window.addEventListener('mousemove', handleMouseMove)
    animationRef.current = requestAnimationFrame(animateGradient)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [mousePosition])

  const gradientStyle = {
    background: `radial-gradient(circle at ${animatedPosition.x}% ${animatedPosition.y}%, 
      rgba(134, 239, 172, 0.3) 0%, 
      rgba(34, 197, 94, 0.2) 25%, 
      rgba(22, 163, 74, 0.1) 50%, 
      rgba(21, 128, 61, 0.05) 75%, 
      transparent 100%)`,
    transition: 'background 0.1s ease-out'
  }

  return (
    <div 
      className={`min-h-screen w-full ${className}`}
      style={gradientStyle}
    >
      {children}
    </div>
  )
} 