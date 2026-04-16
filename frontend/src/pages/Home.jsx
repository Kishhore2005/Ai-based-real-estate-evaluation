import React, { useState, useEffect } from "react";
import { SparklesIcon, ChartBarIcon, CalculatorIcon, ChatBubbleLeftRightIcon, NewspaperIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  // Background images from Unsplash
  const heroImages = [
    "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1920&q=80", // Modern apartment building
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920&q=80", // Luxury house exterior
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=1920&q=80", // Modern residential building
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1920&q=80", // Beautiful house with garden
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&q=80", // Modern house architecture
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch real estate and finance news
  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        // Get API key from environment variable
        const API_KEY = import.meta.env.VITE_NEWS_API_KEY;
        
        if (!API_KEY) {
          console.error('News API key not found in environment variables');
          setLoading(false);
          return;
        }
        
        // Fetch news from real estate specific sources and keywords
        const response = await fetch(
          `https://newsapi.org/v2/everything?q=(housing+stocks+OR+real+estate+stocks+OR+mortgage)&domains=bisnow.com,therealdeal.com,inman.com,housingwire.com,forbes.com,cnbc.com&language=en&sortBy=publishedAt&pageSize=10&apiKey=${API_KEY}`
        );
        
        const data = await response.json();
        
        if (data.articles) {
          setNews(data.articles);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching news:', error);
        setLoading(false);
      }
    };

    fetchNews();
    
    // Refresh news every 1 hour for latest updates
    const newsInterval = setInterval(fetchNews, 60 * 60 * 1000);
    
    return () => clearInterval(newsInterval);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 3000); // Change image every 3 seconds

    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[78vh] flex items-center overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.img
            key={currentImageIndex}
            src={heroImages[currentImageIndex]}
            alt="hero"
            className="absolute inset-0 w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight"
          >
            <span className="text-white">Find Your </span>
            <motion.span 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="text-primary drop-shadow-[0_0_24px_rgba(255,214,10,0.45)]"
            >
              Dream Home
            </motion.span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-6 text-lg sm:text-xl text-white/70 max-w-3xl mx-auto"
          >
            AI-Powered Real Estate Platform for Smart Property Decisions
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-10"
          >
            <Link to="/predict" className="inline-flex items-center gap-3 bg-primary text-black font-semibold px-8 py-3 rounded-xl hover:brightness-95 shadow-[0_0_40px_rgba(255,214,10,0.25)]">
              Get Started
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 mt-16 pb-20">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            <span className="text-white">Powered by </span>
            <span className="text-primary">Artificial Intelligence</span>
          </h2>
          <p className="mt-4 text-white/70 max-w-3xl mx-auto">
            Experience the future of real estate with our cutting-edge AI technology
          </p>
        </motion.div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[{
            title: "AI-Powered Search",
            desc: "Find your dream home with intelligent property recommendations",
            icon: SparklesIcon
          }, {
            title: "Price Prediction",
            desc: "Get accurate property valuations using advanced machine learning",
            icon: ChartBarIcon
          }, {
            title: "Smart Finance Tools",
            desc: "Calculate EMIs, plan your home financing, and analyse ROI with ease.",
            icon: CalculatorIcon
          }, {
            title: "24/7 AI Assistant",
            desc: "Get instant answers to all your real estate queries",
            icon: ChatBubbleLeftRightIcon
          }].map((f, index) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group bg-accent rounded-2xl p-6 ring-1 ring-white/10 shadow transition-all duration-300 ease-out hover:shadow-2xl hover:ring-primary/40 hover:shadow-[0_0_40px_rgba(255,214,10,0.15)]"
            >
              <f.icon className="h-7 w-7 text-primary" />
              <h3 className="mt-3 text-xl font-extrabold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-white/70">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About Us Section */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6">
            <span className="text-white">About </span>
            <span className="text-primary">Our Platform</span>
          </h2>
          <p className="text-lg text-white/70 max-w-3xl mx-auto mb-4">
            Your all-in-one AI-powered real estate solution for making smarter property decisions
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="bg-accent rounded-2xl p-8 ring-1 ring-white/10"
          >
            <h3 className="text-2xl font-bold text-primary mb-4">What We Offer</h3>
            <p className="text-white/80 mb-6 leading-relaxed">
              We combine cutting-edge artificial intelligence with deep real estate expertise to empower you with comprehensive tools and insights for your property journey. Whether you're a first-time homebuyer, a seasoned investor, or looking to sell, our platform equips you with data-driven solutions to make informed decisions. From predictive analytics to personalized recommendations, we streamline every step of the process to ensure you achieve your real estate goals with confidence.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <p className="text-white/70">Advanced AI algorithms for precise property valuations and market predictions</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <p className="text-white/70">Real-time market analysis with insights into trends and opportunities</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <p className="text-white/70">Comprehensive financial planning tools, including EMI calculators and ROI projections</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <p className="text-white/70">Personalized property recommendations tailored to your preferences and budget</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                <p className="text-white/70">Interactive dashboards for visualizing market data and investment potential</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="bg-accent rounded-2xl p-8 ring-1 ring-white/10"
          >
            <h3 className="text-2xl font-bold text-primary mb-4">Our Mission</h3>
            <p className="text-white/80 mb-6 leading-relaxed">
              Our mission is to democratize real estate intelligence by making sophisticated AI tools accessible to everyone, from first-time buyers to seasoned investors. We believe that smart property decisions shouldn't be limited to industry experts. By leveraging advanced machine learning and real-time data, we aim to empower users with the knowledge and confidence to navigate the complex world of real estate. Our goal is to transform the industry by providing transparent, accurate, and user-friendly solutions that prioritize your success.
            </p>
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-primary">100%</p>
                <p className="text-sm text-white/60 mt-1">AI Powered</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-primary">24/7</p>
                <p className="text-sm text-white/60 mt-1">Support</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-primary">99.9%</p>
                <p className="text-sm text-white/60 mt-1">Accuracy</p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 text-center">
                <p className="text-3xl font-bold text-primary">Global</p>
                <p className="text-sm text-white/60 mt-1">Market Insights</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Latest Real Estate News */}
      <section className="max-w-7xl mx-auto px-6 py-20 bg-gradient-to-b from-transparent to-accent/30">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <NewspaperIcon className="h-8 w-8 text-primary" />
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              <span className="text-white">Latest </span>
              <span className="text-primary">Real Estate News</span>
            </h2>
          </div>
          <p className="mt-4 text-white/70 max-w-3xl mx-auto">
            Stay updated with the latest news in real estate, housing markets, and property investments
          </p>
        </motion.div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-accent rounded-2xl p-6 ring-1 ring-white/10 animate-pulse">
                <div className="h-48 bg-white/10 rounded-xl mb-4"></div>
                <div className="h-4 bg-white/10 rounded w-3/4 mb-3"></div>
                <div className="h-3 bg-white/10 rounded w-full mb-2"></div>
                <div className="h-3 bg-white/10 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {news.slice(0, 6).map((article, index) => (
              <motion.a
                key={index}
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group bg-accent rounded-2xl overflow-hidden ring-1 ring-white/10 shadow transition-all duration-300 ease-out hover:shadow-2xl hover:ring-primary/40 hover:shadow-[0_0_40px_rgba(255,214,10,0.15)]"
              >
                {article.urlToImage && (
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={article.urlToImage} 
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-accent to-transparent"></div>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-lg font-bold text-white line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-white/70 line-clamp-3 mb-4">
                    {article.description || 'Click to read more...'}
                  </p>
                  <div className="flex items-center justify-between text-xs text-white/50">
                    <span>{article.source.name}</span>
                    <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}