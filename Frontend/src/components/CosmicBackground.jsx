import React, { useEffect, useRef } from 'react';

export default function CosmicBackground() {
    const canvasRef = useRef(null);
    
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particles = [];
        let stars = [];
        
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        // Create stars
        for (let i = 0; i < 200; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 1.5,
                opacity: Math.random(),
                twinkleSpeed: Math.random() * 0.02 + 0.01
            });
        }
        
        // Create particles
        for (let i = 0; i < 50; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 3 + 1,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                color: `hsl(${Math.random() * 60 + 240}, 100%, ${Math.random() * 30 + 50}%)`,
                opacity: Math.random() * 0.5 + 0.3
            });
        }
        
        const drawGradientBackground = () => {
            const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            gradient.addColorStop(0, '#0a0015');
            gradient.addColorStop(0.3, '#1a0033');
            gradient.addColorStop(0.6, '#2d0052');
            gradient.addColorStop(1, '#0f001f');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        };
        
        const drawNebula = () => {
            // Create nebula clouds
            const nebulaCount = 3;
            for (let i = 0; i < nebulaCount; i++) {
                const x = (canvas.width / nebulaCount) * i + canvas.width / (nebulaCount * 2);
                const y = canvas.height / 2;
                const gradient = ctx.createRadialGradient(x, y, 0, x, y, 300);
                
                if (i % 3 === 0) {
                    gradient.addColorStop(0, 'rgba(138, 43, 226, 0.15)');
                    gradient.addColorStop(0.5, 'rgba(75, 0, 130, 0.08)');
                } else if (i % 3 === 1) {
                    gradient.addColorStop(0, 'rgba(255, 20, 147, 0.12)');
                    gradient.addColorStop(0.5, 'rgba(199, 21, 133, 0.06)');
                } else {
                    gradient.addColorStop(0, 'rgba(0, 191, 255, 0.1)');
                    gradient.addColorStop(0.5, 'rgba(30, 144, 255, 0.05)');
                }
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
        };
        
        const drawStars = () => {
            stars.forEach(star => {
                star.opacity += star.twinkleSpeed;
                if (star.opacity > 1 || star.opacity < 0) {
                    star.twinkleSpeed = -star.twinkleSpeed;
                }
                
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
                ctx.fill();
            });
        };
        
        const drawParticles = () => {
            particles.forEach(particle => {
                particle.x += particle.vx;
                particle.y += particle.vy;
                
                if (particle.x < 0 || particle.x > canvas.width) particle.vx = -particle.vx;
                if (particle.y < 0 || particle.y > canvas.height) particle.vy = -particle.vy;
                
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
                const gradient = ctx.createRadialGradient(
                    particle.x, particle.y, 0,
                    particle.x, particle.y, particle.radius * 2
                );
                gradient.addColorStop(0, particle.color);
                gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = gradient;
                ctx.globalAlpha = particle.opacity;
                ctx.fill();
                ctx.globalAlpha = 1;
            });
        };
        
        const animate = () => {
            drawGradientBackground();
            drawNebula();
            drawStars();
            drawParticles();
            animationFrameId = requestAnimationFrame(animate);
        };
        
        animate();
        
        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);
    
    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0
            }}
        />
    );
}