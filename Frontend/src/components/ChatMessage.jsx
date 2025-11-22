import React, { useState, useEffect } from 'react';
import { User, Sparkles } from 'lucide-react';

const styles = {
    messageContainer: {
        display: 'flex',
        gap: '20px',
        padding: '24px',
        maxWidth: '900px',
        margin: '0 auto',
        width: '100%'
    },
    userMessage: {
        background: 'rgba(102, 126, 234, 0.1)',
        borderLeft: '3px solid rgba(102, 126, 234, 0.6)'
    },
    assistantMessage: {
        background: 'rgba(255, 255, 255, 0.03)'
    },
    avatar: {
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: '4px'
    },
    userAvatar: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
    },
    assistantAvatar: {
        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        boxShadow: '0 4px 12px rgba(240, 147, 251, 0.4)'
    },
    messageContent: {
        flex: 1,
        color: '#ffffff',
        fontSize: '16px',
        lineHeight: '1.75',
        minWidth: 0,
        fontWeight: '400',
        letterSpacing: '0.02em'
    },
    messageText: {
        margin: 0,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
    }
};

export default function ChatMessage({ message, isStreaming }) {
    const isUser = message.role === 'user';
    const [displayedText, setDisplayedText] = useState('');
    const [currentIndex, setCurrentIndex] = useState(0);
    
    useEffect(() => {
        if (isUser || !isStreaming) {
            setDisplayedText(message.content);
            return;
        }
        
        if (currentIndex < message.content.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(message.content.slice(0, currentIndex + 1));
                setCurrentIndex(currentIndex + 1);
            }, 20);
            
            return () => clearTimeout(timeout);
        }
    }, [currentIndex, message.content, isUser, isStreaming]);
    
    useEffect(() => {
        if (!isUser && isStreaming) {
            setDisplayedText('');
            setCurrentIndex(0);
        }
    }, [message.content, isUser, isStreaming]);
    
    return (
        <div style={{
            ...styles.messageContainer,
            ...(isUser ? styles.userMessage : styles.assistantMessage)
        }}>
            <div style={{
                ...styles.avatar,
                ...(isUser ? styles.userAvatar : styles.assistantAvatar)
            }}>
                {isUser ? <User size={20} color="white" /> : <Sparkles size={20} color="white" />}
            </div>
            <div style={styles.messageContent}>
                <p style={styles.messageText}>
                    {isUser ? message.content : displayedText}
                    {!isUser && isStreaming && currentIndex < message.content.length && (
                        <span style={{ opacity: 0.5 }}>▋</span>
                    )}
                </p>
            </div>
        </div>
    );
}