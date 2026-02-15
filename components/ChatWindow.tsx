
import React, { useEffect, useState, useRef } from 'react';
import { db } from '../services/database';
import { ChatMessage, User } from '../types';
import { uploadScreenshot } from '../services/imgbb';
import { Send, Image as ImageIcon, CheckCheck, Loader2 } from 'lucide-react';

interface ChatWindowProps {
  chatId: string;
  currentUser: User;
  recipientName: string;
  isVerified: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chatId, currentUser, recipientName, isVerified }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = db.subscribeToMessages(chatId, setMessages);
    // Mark as read when opening chat
    if (isVerified) {
        db.markMessagesRead(chatId, currentUser.id);
    }
    return () => unsub();
  }, [chatId, currentUser.id, isVerified]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !isVerified) return;

    try {
      await db.sendMessage(chatId, currentUser.id, currentUser.name, newMessage.trim());
      setNewMessage('');
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && isVerified) {
      setIsSending(true);
      try {
        const url = await uploadScreenshot(e.target.files[0]);
        await db.sendMessage(chatId, currentUser.id, currentUser.name, '', url);
      } catch (error) {
        alert("Failed to send image");
      } finally {
        setIsSending(false);
      }
    }
  };

  if (!isVerified) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 p-8 text-center h-full">
        <div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Chat Locked</h3>
          <p className="text-gray-500">Only verified users can access real-time chat.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      {/* Header */}
      <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-gray-800">{recipientName}</h3>
          <p className="text-xs text-green-600 font-medium flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span> Online
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white" ref={scrollRef}>
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] rounded-2xl px-4 py-2 ${isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                {msg.imageUrl && (
                  <img src={msg.imageUrl} alt="Shared" className="rounded-lg mb-2 max-w-full" />
                )}
                {msg.text && <p className="text-sm">{msg.text}</p>}
                <div className={`text-[10px] mt-1 flex items-center justify-end ${isMe ? 'text-indigo-200' : 'text-gray-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  {isMe && <CheckCheck className="w-3 h-3 ml-1" />}
                </div>
              </div>
            </div>
          );
        })}
        {messages.length === 0 && <p className="text-center text-gray-400 text-sm mt-10">Start the conversation!</p>}
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-3 border-t bg-gray-50 flex gap-2 items-center">
        <label className={`cursor-pointer p-2 rounded-full hover:bg-gray-200 text-gray-500 transition-colors ${isSending ? 'opacity-50' : ''}`}>
          {isSending ? <Loader2 className="w-5 h-5 animate-spin"/> : <ImageIcon className="w-5 h-5" />}
          <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isSending} />
        </label>
        <input 
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
          placeholder="Type a message..."
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
        />
        <button type="submit" className="bg-indigo-600 text-white p-2 rounded-full hover:bg-indigo-700 shadow-sm disabled:opacity-50" disabled={!newMessage.trim()}>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
