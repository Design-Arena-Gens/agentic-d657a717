import { useState, useEffect } from 'react'
import styles from '../styles/Home.module.css'

const SAMPLE_EMAILS = [
  {
    id: 1,
    from: 'john.smith@example.com',
    subject: 'Meeting Tomorrow',
    body: 'Hi, can we reschedule our meeting tomorrow to 3 PM?',
    received: new Date(Date.now() - 1000 * 60 * 5),
    isBasic: true,
    category: 'scheduling'
  },
  {
    id: 2,
    from: 'sarah.johnson@company.com',
    subject: 'Project Update Required',
    body: 'Could you please provide an update on the Q4 project status? We need this for the board meeting next week.',
    received: new Date(Date.now() - 1000 * 60 * 15),
    isBasic: false,
    category: 'work'
  },
  {
    id: 3,
    from: 'support@service.com',
    subject: 'Your Account Verification',
    body: 'Please verify your email address by clicking the link below.',
    received: new Date(Date.now() - 1000 * 60 * 30),
    isBasic: true,
    category: 'automated'
  },
  {
    id: 4,
    from: 'mike.wilson@startup.io',
    subject: 'Quick Question',
    body: 'What was the name of that tool you mentioned last week?',
    received: new Date(Date.now() - 1000 * 60 * 45),
    isBasic: true,
    category: 'question'
  },
  {
    id: 5,
    from: 'newsletter@techweekly.com',
    subject: 'Weekly Tech Digest',
    body: 'Here are this week\'s top technology stories...',
    received: new Date(Date.now() - 1000 * 60 * 60),
    isBasic: true,
    category: 'newsletter'
  }
]

function generateDraft(email) {
  const drafts = {
    scheduling: `Hi ${email.from.split('@')[0]},\n\nYes, 3 PM tomorrow works perfectly for me. I'll send a calendar invite shortly.\n\nLooking forward to it!\n\nBest regards`,
    work: `Hi ${email.from.split('@')[0]},\n\nThank you for reaching out. I'll compile a comprehensive update on the Q4 project status and send it to you by end of day.\n\nThe project is currently on track, and I'll include all key metrics and milestones in my report.\n\nBest regards`,
    automated: `This appears to be an automated verification email. I'll review the link and complete the verification process.`,
    question: `Hi ${email.from.split('@')[0]},\n\nI believe you're referring to [Tool Name]. Here's the link: [URL]\n\nLet me know if you need any other details!\n\nBest regards`,
    newsletter: `This is a newsletter email. No reply needed - marked for reading later.`
  }

  return drafts[email.category] || `Hi,\n\nThank you for your email. I'll review this and get back to you shortly.\n\nBest regards`
}

export default function Home() {
  const [emails, setEmails] = useState([])
  const [selectedEmail, setSelectedEmail] = useState(null)
  const [processing, setProcessing] = useState(false)
  const [isMonitoring, setIsMonitoring] = useState(false)
  const [stats, setStats] = useState({
    monitored: 0,
    drafted: 0,
    autoReplied: 0
  })

  useEffect(() => {
    // Load sample emails on mount
    setEmails(SAMPLE_EMAILS.map(email => ({
      ...email,
      draft: null,
      replied: false,
      processed: false
    })))
  }, [])

  const processEmail = async (email) => {
    setProcessing(true)

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    const draft = generateDraft(email)
    const shouldAutoReply = email.isBasic

    setEmails(prevEmails =>
      prevEmails.map(e =>
        e.id === email.id
          ? { ...e, draft, replied: shouldAutoReply, processed: true }
          : e
      )
    )

    setStats(prev => ({
      monitored: prev.monitored + 1,
      drafted: prev.drafted + 1,
      autoReplied: shouldAutoReply ? prev.autoReplied + 1 : prev.autoReplied
    }))

    setProcessing(false)

    if (selectedEmail?.id === email.id) {
      setSelectedEmail({ ...email, draft, replied: shouldAutoReply, processed: true })
    }
  }

  const processAllEmails = async () => {
    setIsMonitoring(true)
    const unprocessed = emails.filter(e => !e.processed)

    for (const email of unprocessed) {
      await processEmail(email)
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    setIsMonitoring(false)
  }

  const sendDraft = (email) => {
    setEmails(prevEmails =>
      prevEmails.map(e =>
        e.id === email.id
          ? { ...e, replied: true }
          : e
      )
    )

    setStats(prev => ({
      ...prev,
      autoReplied: prev.autoReplied + 1
    }))

    if (selectedEmail?.id === email.id) {
      setSelectedEmail({ ...email, replied: true })
    }
  }

  const formatTime = (date) => {
    const now = new Date()
    const diff = Math.floor((now - date) / 1000 / 60)

    if (diff < 1) return 'Just now'
    if (diff < 60) return `${diff}m ago`
    if (diff < 1440) return `${Math.floor(diff / 60)}h ago`
    return `${Math.floor(diff / 1440)}d ago`
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>📧 AI Email Agent</h1>
        <p className={styles.subtitle}>Monitors, drafts, and auto-replies to your emails</p>
      </div>

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{stats.monitored}</div>
          <div className={styles.statLabel}>Monitored</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{stats.drafted}</div>
          <div className={styles.statLabel}>Drafts Created</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statNumber}>{stats.autoReplied}</div>
          <div className={styles.statLabel}>Auto-Replied</div>
        </div>
      </div>

      <div className={styles.controls}>
        <button
          className={styles.primaryButton}
          onClick={processAllEmails}
          disabled={isMonitoring || processing}
        >
          {isMonitoring ? '🔄 Processing...' : '🤖 Process All Emails'}
        </button>
      </div>

      <div className={styles.emailContainer}>
        <div className={styles.emailList}>
          <h2 className={styles.sectionTitle}>Inbox ({emails.length})</h2>
          {emails.map(email => (
            <div
              key={email.id}
              className={`${styles.emailItem} ${selectedEmail?.id === email.id ? styles.selected : ''} ${email.replied ? styles.replied : ''}`}
              onClick={() => setSelectedEmail(email)}
            >
              <div className={styles.emailHeader}>
                <span className={styles.emailFrom}>{email.from}</span>
                <span className={styles.emailTime}>{formatTime(email.received)}</span>
              </div>
              <div className={styles.emailSubject}>{email.subject}</div>
              <div className={styles.emailPreview}>{email.body.substring(0, 60)}...</div>
              <div className={styles.emailBadges}>
                {email.processed && <span className={styles.badge}>✓ Processed</span>}
                {email.replied && <span className={styles.badgeSuccess}>✓ Replied</span>}
                {email.isBasic && <span className={styles.badgeBasic}>Auto-Reply</span>}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.emailDetail}>
          {selectedEmail ? (
            <>
              <div className={styles.detailHeader}>
                <h2>{selectedEmail.subject}</h2>
                <div className={styles.detailMeta}>
                  <strong>From:</strong> {selectedEmail.from}
                </div>
                <div className={styles.detailMeta}>
                  <strong>Received:</strong> {selectedEmail.received.toLocaleString()}
                </div>
              </div>

              <div className={styles.detailBody}>
                <h3>Original Message:</h3>
                <p>{selectedEmail.body}</p>
              </div>

              {!selectedEmail.processed ? (
                <button
                  className={styles.primaryButton}
                  onClick={() => processEmail(selectedEmail)}
                  disabled={processing}
                >
                  {processing ? '🔄 Processing...' : '🤖 Process This Email'}
                </button>
              ) : (
                <div className={styles.draftSection}>
                  <div className={styles.draftHeader}>
                    <h3>AI Generated Draft:</h3>
                    {selectedEmail.isBasic && !selectedEmail.replied && (
                      <span className={styles.autoTag}>✨ Auto-reply candidate</span>
                    )}
                  </div>
                  <div className={styles.draftContent}>
                    {selectedEmail.draft}
                  </div>
                  {!selectedEmail.replied ? (
                    <button
                      className={styles.successButton}
                      onClick={() => sendDraft(selectedEmail)}
                    >
                      ✉️ Send Reply
                    </button>
                  ) : (
                    <div className={styles.repliedMessage}>
                      ✓ Reply sent successfully
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <p>Select an email to view details and AI-generated drafts</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
