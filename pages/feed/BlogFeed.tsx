import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../services/database';
import { BlogPost } from '../../types';
import { Calendar, ArrowRight } from 'lucide-react';

export default function BlogFeed() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = db.subscribeToBlogs((allBlogs) => {
      const published = allBlogs.filter(b => b.status === 'PUBLISHED');
      setBlogs(published);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-gray-800">Community Blog</h2>
      
      {blogs.length === 0 ? (
         <div className="text-center py-20 text-gray-400 bg-white rounded-xl border border-dashed">No posts found. Check back soon!</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogs.map(blog => (
            <article key={blog.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all flex flex-col h-full">
              <div className="h-48 w-full bg-gray-100 relative overflow-hidden">
                {blog.image ? (
                    <img src={blog.image} alt={blog.title} className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" />
                ) : (
                    <div className="w-full h-full bg-indigo-50 flex items-center justify-center text-indigo-200 font-bold text-2xl">FameUp</div>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center text-xs text-gray-500 mb-2">
                    <Calendar className="w-3 h-3 mr-1"/>
                    {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString()}
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                  <Link to={`/dashboard/blog/${blog.id}`} className="hover:text-indigo-600 transition-colors">
                    {blog.title}
                  </Link>
                </h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-1">{blog.excerpt}</p>
                <Link to={`/dashboard/blog/${blog.id}`} className="text-indigo-600 font-bold text-sm hover:text-indigo-800 flex items-center mt-auto">
                  Read Article <ArrowRight className="w-3 h-3 ml-1"/>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}