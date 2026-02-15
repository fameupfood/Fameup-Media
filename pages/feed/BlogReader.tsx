import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../../services/database';
import { BlogPost } from '../../types';
import { Calendar, ArrowLeft } from 'lucide-react';

export default function BlogReader() {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      db.getBlog(id).then(data => {
        setBlog(data);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  if (!blog || blog.status !== 'PUBLISHED') {
    return (
        <div className="text-center py-20">
           <h3 className="text-xl font-bold text-gray-800">Blog not found</h3>
           <Link to="/dashboard/blog" className="text-indigo-600 hover:underline mt-2 inline-block">Back to Feed</Link>
        </div>
    );
  }

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
        <Link to="/dashboard/blog" className="text-gray-500 hover:text-indigo-600 text-sm font-bold flex items-center mb-6">
            <ArrowLeft className="w-4 h-4 mr-1"/> Back to Blog
        </Link>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {blog.image && (
                <div className="w-full h-64 md:h-80 relative">
                    <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
                </div>
            )}
            
            <div className="p-8">
                <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-4">{blog.title}</h1>
                
                <div className="flex items-center text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100">
                    <Calendar className="w-4 h-4 mr-2"/>
                    Published on {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>

                <div className="prose prose-indigo max-w-none text-gray-700 whitespace-pre-wrap">
                    {blog.content}
                </div>
            </div>
        </div>
    </div>
  );
}