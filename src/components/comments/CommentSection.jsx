import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Spinner } from 'react-bootstrap';
import { MessageCircle, Reply, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CommentItem = ({ comment, onReply, onDelete, currentUser, level = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showReplies, setShowReplies] = useState(true);

  const handleReply = async () => {
    if (!replyContent.trim()) return;
    
    setSubmitting(true);
    try {
      await onReply(comment.id, replyContent);
      setReplyContent('');
      setShowReplyForm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const canDelete = currentUser?.role === 'super_admin' || currentUser?.id === comment.user_id;
  const hasReplies = comment.replies && comment.replies.length > 0;
  const maxLevel = 3; // Max indent level

  return (
    <div style={{ marginLeft: `${Math.min(level, maxLevel) * 20}px` }} className="mb-3">
      <Card className="bg-light">
        <Card.Body className="py-2 px-3">
          <div className="d-flex justify-content-between align-items-start">
            <div className="flex-grow-1">
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <strong className="text-primary">{comment.user?.name}</strong>
                <small className="text-muted">
                  {new Date(comment.created_at).toLocaleString()}
                </small>
                {comment.user?.role === 'dpo' && (
                  <span className="badge bg-info text-white" style={{ fontSize: '10px' }}>DPO</span>
                )}
                {comment.user?.role === 'org_admin' && (
                  <span className="badge bg-primary text-white" style={{ fontSize: '10px' }}>Admin</span>
                )}
              </div>
              <p className="mb-1 mt-2">{comment.content}</p>
              <div className="d-flex gap-3">
                <Button 
                  variant="link" 
                  size="sm" 
                  className="p-0 text-decoration-none"
                  onClick={() => setShowReplyForm(!showReplyForm)}
                >
                  <Reply size={14} className="me-1" />
                  Reply
                </Button>
                {hasReplies && (
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="p-0 text-decoration-none"
                    onClick={() => setShowReplies(!showReplies)}
                  >
                    {showReplies ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    {showReplies ? ' Hide' : ' Show'} {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                  </Button>
                )}
              </div>

              {showReplyForm && (
                <div className="mt-2">
                  <Form.Control
                    as="textarea"
                    rows={2}
                    placeholder={`Reply to ${comment.user?.name}...`}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    className="mb-2"
                  />
                  <div className="d-flex gap-2">
                    <Button size="sm" onClick={handleReply} disabled={submitting}>
                      {submitting ? 'Posting...' : 'Post Reply'}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="secondary" 
                      onClick={() => setShowReplyForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            {canDelete && (
              <Button 
                variant="link" 
                size="sm" 
                className="text-danger p-0"
                onClick={() => onDelete(comment.id)}
              >
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        </Card.Body>
      </Card>

      {/* Render replies recursively */}
      {hasReplies && showReplies && (
        <div className="mt-2">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onDelete={onDelete}
              currentUser={currentUser}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const CommentSection = ({ requestId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComments();
  }, [requestId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/requests/${requestId}/comments`);
      console.log('Fetched comments:', response.data);
      setComments(response.data || []);
    } catch (error) {
      console.error('Failed to load comments:', error);
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    try {
      await api.post(`/requests/${requestId}/comments`, { content: newComment });
      toast.success('Comment added');
      setNewComment('');
      fetchComments(); // Refresh all comments
    } catch (error) {
      console.error('Failed to add comment:', error);
      toast.error('Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentId, content) => {
    try {
      await api.post(`/requests/${requestId}/comments`, {
        content: content,
        parent_id: parentId
      });
      toast.success('Reply added');
      fetchComments(); // Refresh all comments to show the new reply
    } catch (error) {
      console.error('Failed to add reply:', error);
      toast.error('Failed to add reply');
      throw error;
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        toast.success('Comment deleted');
        fetchComments(); // Refresh comments
      } catch (error) {
        console.error('Failed to delete comment:', error);
        toast.error('Failed to delete comment');
      }
    }
  };

  if (loading) {
    return (
      <div className="text-center py-3">
        <Spinner animation="border" size="sm" />
      </div>
    );
  }

  return (
    <div>
      <h5 className="mb-3">
        <MessageCircle size={20} className="me-2" />
        Comments ({comments.length})
      </h5>

      {/* Add new comment form */}
      <Form onSubmit={handleAddComment} className="mb-4">
        <Form.Group>
          <Form.Control
            as="textarea"
            rows={3}
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            required
          />
        </Form.Group>
        <Button type="submit" variant="primary" className="mt-2" disabled={submitting}>
          {submitting ? 'Posting...' : 'Post Comment'}
        </Button>
      </Form>

      {/* Comments list */}
      <div className="comments-section" style={{ maxHeight: '500px', overflowY: 'auto' }}>
        {comments.length === 0 ? (
          <p className="text-muted text-center py-4">No comments yet. Start the conversation!</p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReply={handleReply}
              onDelete={handleDeleteComment}
              currentUser={user}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;