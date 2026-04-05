// app/community/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import ThreeDIcon from '@/components/ThreeDIcon';

interface Post {
  _id: string;
  title: string;
  body: string;
  deviceCategory: string;
  author: { name: string; _id: string };
  answers: any[];
  tags: string[];
  views: number;
  solved: boolean;
  createdAt: string;
}

export default function CommunityPage() {
  const { data: session } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    body: '',
    deviceCategory: '',
    tags: '',
  });

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/community');
      const data = await response.json();
      setPosts(data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session) {
      alert('Please sign in to create a post');
      return;
    }

    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newPost,
          tags: newPost.tags.split(',').map(t => t.trim()),
        }),
      });

      if (response.ok) {
        setShowModal(false);
        setNewPost({ title: '', body: '', deviceCategory: '', tags: '' });
        fetchPosts();
      } else {
        alert('Failed to create post');
      }
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post');
    }
  };

  const categories = ['Laptop', 'Smartphone', 'Tablet', 'Headphones', 'Smartwatch', 'Other'];

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner} />
        <p>Loading community posts...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.inner}>
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.iconWrap}>
              <ThreeDIcon name="chat" size={36} />
            </div>
            <div>
              <h1 style={styles.title}>Community Forum</h1>
              <p style={styles.subtitle}>Ask questions, share knowledge, and help others fix their devices</p>
            </div>
          </div>
          <button onClick={() => setShowModal(true)} style={styles.postBtn}>
            + Ask Question
          </button>
        </div>

        <div style={styles.categoriesBar}>
          {categories.map(cat => (
            <button key={cat} style={styles.categoryChip}>{cat}</button>
          ))}
        </div>

        <div style={styles.postsList}>
          {posts.map(post => (
            <Link href={`/community/${post._id}`} key={post._id} style={styles.postCard}>
              <div style={styles.postHeader}>
                <div style={styles.postTitleRow}>
                  <h3 style={styles.postTitle}>{post.title}</h3>
                  {post.solved && (
                    <span style={styles.solvedBadge}>✓ Solved</span>
                  )}
                </div>
                <div style={styles.postMeta}>
                  <span style={styles.postCategory}>{post.deviceCategory}</span>
                  <span style={styles.postTime}>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <p style={styles.postPreview}>{post.body.slice(0, 150)}...</p>
              <div style={styles.postFooter}>
                <div style={styles.postStats}>
                  <span style={styles.postStatItem}>
                    <ThreeDIcon name="chat" size={16} float={false} />
                    {post.answers.length} answers
                  </span>
                  <span style={styles.postStatItem}>
                    <ThreeDIcon name="eye" size={16} float={false} />
                    {post.views} views
                  </span>
                </div>
                <div style={styles.postTags}>
                  {post.tags.slice(0, 3).map(tag => (
                    <span key={tag} style={styles.tag}>#{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Create Post Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2>Ask a Question</h2>
              <button onClick={() => setShowModal(false)} style={styles.modalClose}>✕</button>
            </div>
            <form onSubmit={handleCreatePost}>
              <input
                type="text"
                placeholder="Title"
                value={newPost.title}
                onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                style={styles.modalInput}
                required
              />
              <select
                value={newPost.deviceCategory}
                onChange={(e) => setNewPost({ ...newPost, deviceCategory: e.target.value })}
                style={styles.modalSelect}
                required
              >
                <option value="">Select device category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <textarea
                placeholder="Describe your issue in detail..."
                value={newPost.body}
                onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
                style={styles.modalTextarea}
                rows={6}
                required
              />
              <input
                type="text"
                placeholder="Tags (comma separated)"
                value={newPost.tags}
                onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                style={styles.modalInput}
              />
              <button type="submit" style={styles.modalSubmit}>Post Question</button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
    padding: '60px 20px',
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(160deg, #0a0a1a 0%, #0d0d2b 40%, #0a1628 100%)',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '3px solid rgba(99,102,241,0.15)',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  iconWrap: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))',
    border: '1px solid rgba(99,102,241,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '32px',
    fontWeight: '800',
    color: '#f1f5f9',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '14px',
    color: '#64748b',
  },
  postBtn: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(99,102,241,0.3)',
  },
  categoriesBar: {
    display: 'flex',
    gap: '10px',
    marginBottom: '32px',
    overflowX: 'auto',
    paddingBottom: '8px',
  },
  categoryChip: {
    padding: '8px 16px',
    background: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '50px',
    color: '#a5b4fc',
    fontSize: '13px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  postsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  postCard: {
    padding: '24px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(99,102,241,0.12)',
    borderRadius: '20px',
    textDecoration: 'none',
    transition: 'all 0.3s ease',
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  postTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap',
  },
  postTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: '18px',
    fontWeight: '700',
    color: '#f1f5f9',
    margin: 0,
  },
  solvedBadge: {
    padding: '4px 10px',
    background: 'rgba(16,185,129,0.12)',
    border: '1px solid rgba(16,185,129,0.25)',
    borderRadius: '50px',
    fontSize: '11px',
    color: '#34d399',
    fontWeight: '600',
  },
  postMeta: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  postCategory: {
    padding: '4px 10px',
    background: 'rgba(99,102,241,0.08)',
    borderRadius: '50px',
    fontSize: '11px',
    color: '#818cf8',
  },
  postTime: {
    fontSize: '12px',
    color: '#475569',
  },
  postPreview: {
    fontSize: '14px',
    color: '#94a3b8',
    lineHeight: '1.6',
    marginBottom: '16px',
  },
  postFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  postStats: {
    display: 'flex',
    gap: '16px',
    fontSize: '13px',
    color: '#64748b',
  },
  postStatItem: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  },
  postTags: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  tag: {
    fontSize: '11px',
    color: '#6366f1',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.8)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '20px',
  },
  modal: {
    background: 'linear-gradient(160deg, #0a0a1a, #0d0d2b)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '24px',
    padding: '32px',
    maxWidth: '500px',
    width: '100%',
    animation: 'fadeIn 0.3s ease',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  modalClose: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    fontSize: '24px',
    cursor: 'pointer',
  },
  modalInput: {
    width: '100%',
    padding: '12px 16px',
    marginBottom: '16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px',
    color: '#f1f5f9',
    fontSize: '14px',
  },
  modalSelect: {
    width: '100%',
    padding: '12px 16px',
    marginBottom: '16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px',
    color: '#f1f5f9',
    fontSize: '14px',
  },
  modalTextarea: {
    width: '100%',
    padding: '12px 16px',
    marginBottom: '16px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px',
    color: '#f1f5f9',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    resize: 'vertical',
  },
  modalSubmit: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    border: 'none',
    borderRadius: '12px',
    color: 'white',
    fontSize: '15px',
    fontWeight: '600',
    cursor: 'pointer',
  },
};
