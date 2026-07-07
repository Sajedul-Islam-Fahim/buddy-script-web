import { useEffect, useRef, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import LeftSidebar from '../components/layout/LeftSidebar';
import RightSidebar from '../components/layout/RightSidebar';
import CreatePost from '../components/feed/CreatePost';
import PostCard from '../components/feed/PostCard';
import useFeed from '../hooks/useFeed';

const STORIES = [
  { img: 'card_ppl2', name: 'Ryan Roslansky' },
  { img: 'card_ppl3', name: 'Ryan Roslansky' },
  { img: 'card_ppl4', name: 'Ryan Roslansky' },
];

export default function FeedPage() {
  const { posts, loading, initialLoad, hasMore, loadMore, prependPost, updatePost, removePost } =
    useFeed();

  const [darkMode, setDarkMode] = useState(false);

  // ── Infinite scroll via IntersectionObserver ──────────────────
  const sentinelRef = useRef(null);
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) loadMore(); },
      { rootMargin: '300px' },
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className={`_layout _layout_main_wrapper${darkMode ? ' _dark_wrapper' : ''}`}>
      {/* ── Dark/light mode switch ── */}
      <div className="_layout_mode_swithing_btn">
        <button
          type="button"
          className="_layout_swithing_btn_link"
          onClick={() => setDarkMode((d) => !d)}
        >
          <div className="_layout_swithing_btn">
            <div className="_layout_swithing_btn_round" />
          </div>
          <div className="_layout_change_btn_ic1">
            <svg xmlns="http://www.w3.org/2000/svg" width="11" height="16" fill="none" viewBox="0 0 11 16">
              <path fill="#fff" d="M2.727 14.977l.04-.498-.04.498zm-1.72-.49l.489-.11-.489.11zM3.232 1.212L3.514.8l-.282.413zM9.792 8a6.5 6.5 0 00-6.5-6.5v-1a7.5 7.5 0 017.5 7.5h-1zm-6.5 6.5a6.5 6.5 0 006.5-6.5h1a7.5 7.5 0 01-7.5 7.5v-1z" />
            </svg>
          </div>
          <div className="_layout_change_btn_ic2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="4.389" stroke="#fff" transform="rotate(-90 12 12)" />
              <path stroke="#fff" strokeLinecap="round" d="M3.444 12H1M23 12h-2.444M5.95 5.95L4.222 4.22M19.778 19.779L18.05 18.05M12 3.444V1M12 23v-2.445M18.05 5.95l1.728-1.729M4.222 19.779L5.95 18.05" />
            </svg>
          </div>
        </button>
      </div>

      <div className="_main_layout">
        <Navbar />

        <div className="container _custom_container">
          <div className="_layout_inner_wrap">
            <div className="row">
              {/* ── Left Sidebar ── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <LeftSidebar />
              </div>

              {/* ── Middle feed column ── */}
              <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
                <div className="_layout_middle_wrap">
                  <div className="_layout_middle_inner">
                    {/* ── Story row (decorative) ── */}
                    <div className="_feed_inner_ppl_card _mar_b16">
                      <div className="row">
                        <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 col">
                          <div className="_feed_inner_profile_story _b_radious6">
                            <div className="_feed_inner_profile_story_image">
                              <img src="/assets/images/card_ppl1.png" alt="Image" className="_profile_story_img" />
                              <div className="_feed_inner_story_txt">
                                <div className="_feed_inner_story_btn">
                                  <button type="button" className="_feed_inner_story_btn_link">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" fill="none" viewBox="0 0 10 10">
                                      <path stroke="#fff" strokeLinecap="round" d="M.5 4.884h9M4.884 9.5v-9" />
                                    </svg>
                                  </button>
                                </div>
                                <p className="_feed_inner_story_para">Your Story</p>
                              </div>
                            </div>
                          </div>
                        </div>
                        {STORIES.map((s, i) => (
                          <div className="col-xl-3 col-lg-3 col-md-4 col-sm-4 col" key={i}>
                            <div className="_feed_inner_public_story _b_radious6">
                              <div className="_feed_inner_public_story_image">
                                <img src={`/assets/images/${s.img}.png`} alt="Image" className="_public_story_img" />
                                <div className="_feed_inner_pulic_story_txt">
                                  <p className="_feed_inner_pulic_story_para">{s.name}</p>
                                </div>
                                <div className="_feed_inner_public_mini">
                                  <img src="/assets/images/mini_pic.png" alt="Image" className="_public_mini_img" />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ── Create post ── */}
                    <CreatePost onCreated={prependPost} />

                    {/* ── Posts ── */}
                    {initialLoad ? (
                      <div className="feed-skeleton">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="skeleton-card">
                            <div className="skeleton-header" />
                            <div className="skeleton-body" />
                            <div className="skeleton-body short" />
                          </div>
                        ))}
                      </div>
                    ) : posts.length === 0 ? (
                      <div className="empty-feed">
                        <p>No posts yet. Be the first to share something!</p>
                      </div>
                    ) : (
                      posts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          onDeleted={removePost}
                          onUpdated={updatePost}
                        />
                      ))
                    )}

                    {/* ── Infinite scroll sentinel ── */}
                    <div ref={sentinelRef} className="scroll-sentinel">
                      {loading && !initialLoad && (
                        <div className="loading-spinner">
                          <div className="spinner" />
                        </div>
                      )}
                      {!hasMore && posts.length > 0 && (
                        <p className="end-of-feed">You're all caught up ✓</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Right Sidebar ── */}
              <div className="col-xl-3 col-lg-3 col-md-12 col-sm-12">
                <RightSidebar />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
