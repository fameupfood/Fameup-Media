import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import { db } from '../../services/database';
import { BlogPost } from '../../types';
import { Calendar, ArrowLeft } from 'lucide-react';

export default function BlogDetail() {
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

  if (loading) {
    return (
      <PublicLayout>
        <div className="min-h-screen flex justify-center items-center bg-gray-50">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      </PublicLayout>
    );
  }

  if (!blog || (blog.status !== 'PUBLISHED')) {
    return (
      <PublicLayout>
        <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 px-4">
           <h1 className="text-3xl font-bold text-gray-900 mb-4">Blog Post Not Found</h1>
           <p className="text-gray-500 mb-8">The article you are looking for does not exist or has been removed.</p>
           <Link to="/blog" className="text-indigo-600 font-bold hover:underline">&larr; Back to Blog</Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="bg-white min-h-screen pb-20">
        {/* Header Image */}
        {blog.image && (
             <div className="w-full h-64 md:h-96 relative">
                 <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/30"></div>
             </div>
        )}

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
                <Link to="/blog" className="text-gray-500 hover:text-indigo-600 text-sm font-bold flex items-center mb-6">
                    <ArrowLeft className="w-4 h-4 mr-1"/> Back to Blog
                </Link>
                
                <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-6 leading-tight">{blog.title}</h1>
                
                <div className="flex items-center text-sm text-gray-500 mb-8 pb-8 border-b border-gray-100">
                    <Calendar className="w-4 h-4 mr-2"/>
                    Published on {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>

                <div className="prose prose-indigo prose-lg max-w-none text-gray-700 whitespace-pre-wrap">
                    {blog.content}
                </div>
            </div>
        </div>
      </div>
    </PublicLayout>
  );
}