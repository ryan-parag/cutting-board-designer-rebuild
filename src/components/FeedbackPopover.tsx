import { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatePresence, motion } from 'framer-motion';

const FeedbackPopover = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, sending, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');

    try {
      const response = await fetch('/api/slack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `New Feedback from ${email.length > 0 ? email : 'Unknown'}: ${feedback}` }),
      });

      if (response.ok) {
        setStatus('success');
        setFeedback('');
        setEmail('');
        setTimeout(() => setIsOpen(false), 500);
      } else {
        throw new Error('Failed to send');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className=" absolute bottom-8 md:bottom-4 left-auto right-6 z-20">
      <AnimatePresence>
        <div className={`transition transform backdrop-blur-xl border border-black/5 shadow-lg overflow-hidden ${isOpen ? 'rounded-lg bg-white' : 'rounded-full bg-black/10'}`}>
          {
            isOpen ? (
              <motion.div
                className="p-3 flex flex-col w-80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.24, delay: 0 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare size={16} />
                    <h3 className="text-sm font-medium">Feedback</h3>
                  </div>
                  <Button variant="outline" size="icon" className="w-8 h-8 rounded-full border-transparent" onClick={() => setIsOpen(false)}>
                    <X size={20} />
                  </Button>
                </div>
                <form onSubmit={handleSubmit}>
                  <textarea
                    className="transition w-full border border-black/10  bg-transparent hover:bg-black/5 p-2 text-sm rounded-md focus:outline-none focus:ring-0 focus:border-black/50 h-32 placeholder:text-black/30"
                    placeholder="Ideas, suggestions, or issues"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    required
                  />
                  <hr/>
                  <input
                    type="email"
                    placeholder="Your email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="transition w-full border border-black/10 bg-transparent hover:bg-black/5 p-2 text-sm rounded-md focus:outline-none focus:ring-0 focus:border-black/50 placeholder:text-black/30"
                  />
                  <Button
                    type="submit"
                    disabled={status === 'sending' || feedback.length < 8}
                    className="w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed">
                      {status === 'sending' ? 'Sending...' : 'Send Feedback'}
                  </Button>
                  {status === 'success' && <p className="text-green-700 dark:text-green-300 text-xs mt-1">Sent!</p>}
                  {status === 'error' && <p className="text-red-700 dark:text-red-300 text-xs mt-1">Something went wrong!</p>}
                </form>
              </motion.div>
            )
            :
            (
              <button onClick={() => setIsOpen(!isOpen)} className={`p-3 transition transform text-sm font-medium hover:bg-muted active:scale-95`}>
                <MessageSquare size={20} />
              </button>
            )
          }
        </div>
      </AnimatePresence>
    </div>
  );
};

export default FeedbackPopover;