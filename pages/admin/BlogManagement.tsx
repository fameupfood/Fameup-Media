import React, { useEffect, useState } from 'react';
import { db } from '../../services/database';
import { BlogPost } from '../../types';
import { Edit, Trash2, Plus, X, Globe, Eye, EyeOff, Save } from 'lucide-react';

export default function BlogManagement() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [image, setImage] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');

  useEffect(() => {
    const unsub = db.subscribeToBlogs(setBlogs);
    return () => unsub();
  }, []);

  const openCreateModal = () => {
    setEditingBlog(null);
    setTitle('');
    setImage('');
    setExcerpt('');
    setContent('');
    setStatus('DRAFT');
    setIsModalOpen(true);
  };

  const openEditModal = (blog: BlogPost) => {
    setEditingBlog(blog);
    setTitle(blog.title);
    setImage(blog.image);
    setExcerpt(blog.excerpt);
    setContent(blog.content);
    setStatus(blog.status);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBlog) {
        await db.updateBlog(editingBlog.id, {
          title, image, excerpt, content, status
        });
        alert("Blog updated successfully!");
      } else {
        await db.createBlog(title, content, excerpt, image, status);
        alert("Blog created successfully!");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this blog?")) {
      await db.deleteBlog(id);
    }
  };

  const toggleStatus = async (blog: BlogPost) => {
    const newStatus = blog.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    await db.updateBlog(blog.id, { status: newStatus });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Blog Management</h2>
        <button onClick={openCreateModal} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold flex items-center hover:bg-indigo-700">
          <Plus className="w-5 h-5 mr-2" /> New Blog
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Blog</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {blogs.map(blog => (
                <tr key={blog.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      {blog.image && (
                        <img src={blog.image} alt="" className="h-10 w-16 object-cover rounded mr-3 bg-gray-100" />
                      )}
                      <div>
                        <div className="text-sm font-bold text-gray-900">{blog.title}</div>
                        <div className="text-xs text-gray-500 truncate max-w-xs">{blog.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                      blog.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {blog.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(blog.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                     <button onClick={() => toggleStatus(blog)} className="text-gray-500 hover:text-indigo-600" title={blog.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}>
                        {blog.status === 'PUBLISHED' ? <EyeOff className="w-5 h-5"/> : <Eye className="w-5 h-5"/>}
                     </button>
                     <button onClick={() => openEditModal(blog)} className="text-blue-600 hover:text-blue-900">
                        <Edit className="w-5 h-5"/>
                     </button>
                     <button onClick={() => handleDelete(blog.id)} className="text-red-600 hover:text-red-900">
                        <Trash2 className="w-5 h-5"/>
                     </button>
                  </td>
                </tr>
              ))}
              {blogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-400">
                    No blogs found. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-xl">
              <h3 className="font-bold text-lg">{editingBlog ? 'Edit Blog' : 'Create New Blog'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-black"><X className="w-6 h-6"/></button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Blog Title</label>
                  <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" required value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                
                <div className="col-span-1 md:col-span-2">
                   <label className="block text-sm font-bold text-gray-700 mb-1">Featured Image URL</label>
                   <div className="flex gap-2">
                      <input className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="https://..." value={image} onChange={e => setImage(e.target.value)} />
                      {image && <img src={image} alt="Preview" className="h-10 w-16 object-cover rounded border" />}
                   </div>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Short Excerpt (Summary)</label>
                  <textarea rows={2} className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none" required value={excerpt} onChange={e => setExcerpt(e.target.value)} />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-1">Content (Rich Text supported via Formatting)</label>
                  <textarea rows={12} className="w-full border p-2 rounded focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm whitespace-pre-wrap" required value={content} onChange={e => setContent(e.target.value)} placeholder="Type your content here..." />
                  <p className="text-xs text-gray-400 mt-1">Tip: Use blank lines for new paragraphs.</p>
                </div>

                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-1">Status</label>
                   <select className="w-full border p-2 rounded focus:ring-indigo-500 outline-none" value={status} onChange={e => setStatus(e.target.value as any)}>
                      <option value="DRAFT">Draft (Hidden)</option>
                      <option value="PUBLISHED">Published (Visible)</option>
                   </select>
                </div>
              </div>
            </form>

            <div className="p-4 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg font-bold">Cancel</button>
              <button onClick={handleSave} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 shadow-sm flex items-center">
                <Save className="w-4 h-4 mr-2"/> Save Blog
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}