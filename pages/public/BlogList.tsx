import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PublicLayout from '../../components/PublicLayout';
import { db } from '../../services/database';
import { BlogPost } from '../../types';
import { Calendar, ArrowRight } from 'lucide-react';

export default function BlogList() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = db.subscribeToBlogs((allBlogs) => {
      // Filter only published blogs for public view
      const published = allBlogs.filter(b => b.status === 'PUBLISHED');
      setBlogs(published);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  return (
    <PublicLayout>
      <div className="bg-gray-50 min-h-screen py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">Our Blog</h1>
            <p className="mt-4 text-xl text-gray-500">Insights, tips, and news from the world of influencer marketing.</p>
          </div>

          {loading ? (
             <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>
          ) : blogs.length === 0 ? (
             <div className="text-center py-20 text-gray-400">No posts found. Check back soon!</div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-3 md:grid-cols-2">
              {blogs.map(blog => (
                <article key={blog.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all flex flex-col h-full">
                  <div className="h-48 w-full bg-gray-200 relative overflow-hidden">
                    {blog.image ? (
                        <img src={blog.image} alt={blog.title} className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" />
                    ) : (
                        <div className="w-full h-full bg-indigo-100 flex items-center justify-center text-indigo-300 font-bold text-3xl">FameUp</div>
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                        <Calendar className="w-4 h-4 mr-1"/>
                        {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                      <Link to={`/blog/${blog.id}`} className="hover:text-indigo-600 transition-colors">
                        {blog.title}
                      </Link>
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-3 flex-1">{blog.excerpt}</p>
                    <Link to={`/blog/${blog.id}`} className="text-indigo-600 font-bold hover:text-indigo-800 flex items-center mt-auto">
                      Read Article <ArrowRight className="w-4 h-4 ml-1"/>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}