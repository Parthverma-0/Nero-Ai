import React from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';

const styles = {
    sidebar: {
        width: '260px',
        height: '100vh',
        background: 'rgba(10, 10, 20, 0.85)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        flexDirection: 'column',
        padding: '12px',
        zIndex: 10,
        position: 'relative'
    },
    newChatButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 16px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        border: 'none',
        borderRadius: '12px',
        color: 'white',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
        marginBottom: '16px'
    },
    chatsContainer: {
        flex: 1,
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    chatItem: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px',
        background: 'rgba(255, 255, 255, 0.05)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '10px',
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
    },
    chatItemActive: {
        background: 'rgba(102, 126, 234, 0.2)',
        borderColor: 'rgba(102, 126, 234, 0.4)',
        color: 'white'
    },
    chatItemContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        flex: 1,
        minWidth: 0
    },
    chatTitle: {
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis'
    },
    deleteButton: {
        background: 'transparent',
        border: 'none',
        color: 'rgba(255, 255, 255, 0.4)',
        cursor: 'pointer',
        padding: '4px',
        display: 'flex',
        alignItems: 'center',
        transition: 'color 0.2s ease'
    }
};

export default function ChatSidebar({ conversations, activeConversationId, onNewChat, onSelectChat, onDeleteChat }) {
    return (
        <div style={styles.sidebar}>
            <button 
                style={styles.newChatButton}
                onClick={onNewChat}
                onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                }}
            >
                <Plus size={20} />
                New Chat &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<i className="fa-solid fa-pen-to-square"></i>
            </button>
            
            <div style={styles.chatsContainer}>
                {conversations.map(conv => (
                    <div
                        key={conv.id}
                        style={{
                            ...styles.chatItem,
                            ...(conv.id === activeConversationId ? styles.chatItemActive : {})
                        }}
                        onClick={() => onSelectChat(conv.id)}
                        onMouseEnter={(e) => {
                            if (conv.id !== activeConversationId) {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (conv.id !== activeConversationId) {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            }
                        }}
                    >
                        <div style={styles.chatItemContent}>
                            <MessageSquare size={16} />
                            <span style={styles.chatTitle}>{conv.title}</span>
                        </div>
                        <button
                            style={styles.deleteButton}
                            onClick={(e) => {
                                e.stopPropagation();
                                onDeleteChat(conv.id);
                            }}
                            onMouseEnter={(e) => e.target.style.color = '#ff4444'}
                            onMouseLeave={(e) => e.target.style.color = 'rgba(255, 255, 255, 0.4)'}
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                ))}
            </div>
            <div>
                <p>Made By Parth &hearts;</p>
            </div>
        </div>
    );
}