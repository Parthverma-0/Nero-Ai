import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

const styles = {
    inputContainer: {
        padding: '24px',
        background: 'rgba(10, 10, 20, 0.7)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        position: 'relative',
        zIndex: 10
    },
    inputWrapper: {
        maxWidth: '900px',
        margin: '0 auto',
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        gap: '12px'
    },
    textarea: {
        flex: 1,
        background: 'rgba(255, 255, 255, 0.08)',
        border: '2px solid rgba(255, 255, 255, 0.15)',
        borderRadius: '16px',
        padding: '16px 20px',
        color: 'white',
        fontSize: '15px',
        fontFamily: 'inherit',
        resize: 'none',
        outline: 'none',
        minHeight: '56px',
        maxHeight: '200px',
        lineHeight: '1.5',
        transition: 'all 0.3s ease'
    },
    sendButton: {
        width: '56px',
        height: '56px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        border: 'none',
        color: 'white',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
    },
    sendButtonDisabled: {
        opacity: 0.5,
        cursor: 'not-allowed'
    }
};

export default function ChatInput({ onSend, isLoading }) {
    const [message, setMessage] = useState('');
    
    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim() && !isLoading) {
            onSend(message);
            setMessage('');
        }
    };
    
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };
    
    return (
        <div style={styles.inputContainer}>
            <form onSubmit={handleSubmit} style={styles.inputWrapper}>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message..."
                    style={styles.textarea}
                    disabled={isLoading}
                    rows={1}
                    onFocus={(e) => {
                        e.target.style.borderColor = 'rgba(102, 126, 234, 0.6)';
                        e.target.style.background = 'rgba(255, 255, 255, 0.12)';
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                        e.target.style.background = 'rgba(255, 255, 255, 0.08)';
                    }}
                />
                <button
                    type="submit"
                    style={{
                        ...styles.sendButton,
                        ...((!message.trim() || isLoading) ? styles.sendButtonDisabled : {})
                    }}
                    disabled={!message.trim() || isLoading}
                    onMouseEnter={(e) => {
                        if (message.trim() && !isLoading) {
                            e.target.style.transform = 'translateY(-2px)';
                            e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
                        }
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = 'translateY(0)';
                        e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }}
                >
                    {isLoading ? <Loader2 size={24} className="spinner" /> : <Send size={24} />}
                </button>
            </form>
            <style>{`
                .spinner {
                    animation: spin 1s linear infinite;
                }
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                textarea::placeholder {
                    color: rgba(255, 255, 255, 0.4);
                }
            `}</style>
        </div>
    );
}