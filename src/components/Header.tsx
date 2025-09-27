﻿﻿﻿import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { listMemorials, type Memorial } from '@/lib/memorials'
import { HDate } from '@hebcal/core'
import { Menu, X, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/routes/useAuth'

type StorySuggestion = {
  id: string
  title: string
}

function sanitizeName(raw: any): string {
  let s = String(raw ?? '').trim()
  s = s.replace(/^\s*\[\s*"(.*)"\s*\]\s*$/s, '$1')
  s = s.replace(/^\{"?(.*?)"?\}$/, '$1') // Remove {value} or {"value"}
  s = s.replace(/^["'\[\]]+|["'\[\]]+$/g, '')
  s = s.replace(/\s+/g, ' ').trim()
  return s
}

export default function Header() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [logoUrl, setLogoUrl] = useState<string>('')
  const [hebDate, setHebDate] = useState<string>('')
  const [memorial, setMemorial] = useState<Memorial | null>(null)
  const [open, setOpen] = useState(false)
  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchSuggestions, setSearchSuggestions] = useState<StorySuggestion[]>([])
  const [isSearchFocused, setIsSearchFocused] = useState(false)

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'site_logo_url')
        .maybeSingle()
      setLogoUrl(data?.value || '/logo.png')
    })()
  }, [])

  useEffect(() => {
    try {
      const hd: any = new HDate(new Date())
      const text = typeof hd.renderGematriya === 'function' ? hd.renderGematriya() : hd.render('he')
      setHebDate(text)
    } catch {
      setHebDate('')
    }
  }, [])

  useEffect(() => {
    (async () => {
      try {
        // Efficiently fetch a single random memorial
        // 1. Get the total count of memorials
        const { count, error: countError } = await supabase
          .from('memorials')
          .select('id', { count: 'exact', head: true });

        if (countError || !count || count === 0) return;

        // 2. Fetch one random row
        const randomOffset = Math.floor(Math.random() * count);
        const { data, error: fetchError } = await supabase
          .from('memorials')
          .select('*')
          .range(randomOffset, randomOffset);

        if (fetchError || !data || data.length === 0) return;
        setMemorial(data[0]);
      } catch (e) {
        console.error("Failed to fetch random memorial:", e);
      }
    })()
  }, [])

  const memorialText = useMemo(() => {
    if (!memorial) return ''
    const parents: string[] = []
    if (memorial.father_name) parents.push(sanitizeName(memorial.father_name))
    if (memorial.mother_name) parents.push(sanitizeName(memorial.mother_name))
    if (parents.length > 0) {
      const relation = sanitizeName(memorial.gender) === 'female' ? 'בת' : 'בן'
      const joined = parents[0] + (parents.length > 1 ? ' ו' + parents[1] : '')
      return `${sanitizeName(memorial.honoree)} ${relation} ${joined}`
    }
    return sanitizeName(memorial.honoree)
  }, [memorial])

  const links = [
    { href: '/about', label: 'אודות' },
    { href: '/stories', label: 'סיפורים' },
    { href: '/drive', label: 'סיפורים ברצף לנסיעה' },
    { href: '/series', label: 'סדרות' },
    { href: '/ilui', label: 'לעילוי נשמת' },
    { href: '/contact', label: 'צור קשר' }
  ]

  function submitSearch() {
    const term = (searchQuery || '').trim()
    if (!term) return
    navigate(`/stories?q=${encodeURIComponent(term)}`)
  }

  // --- Server-side search with Debouncing ---
  useEffect(() => {
    // Hide suggestions if not focused or query is empty
    if (!isSearchFocused || !searchQuery.trim()) {
      setSearchSuggestions([])
      return
    }

    // Debounce: wait 300ms after user stops typing
    const handler = setTimeout(async () => {
      const term = searchQuery.trim()
      if (!term) return

      // Use Supabase Full-Text Search
      const { data, error } = await supabase
        .from('stories')
        .select('id, title')
        // Format for multi-word search: 'word1' & 'word2'
        .textSearch('title', term.split(' ').filter(Boolean).map(t => `${t}:*`).join(' & '))
        .limit(5)
      if (!error) setSearchSuggestions(data || [])
    }, 300)

    return () => clearTimeout(handler) // Cleanup on new keystroke
  }, [searchQuery, isSearchFocused])

  const renderSearch = (wrapperClassName = "") => {
    const showSuggestions = searchSuggestions.length > 0 && isSearchFocused;
    return (
    <form
      role="search"
      onSubmit={(e) => { e.preventDefault(); submitSearch(); }}
      className={`relative w-full md:w-auto md:max-w-sm ${wrapperClassName}`}
    >
      <label htmlFor="search-input" className="sr-only">חיפוש סיפורים</label>
      <input
        id="search-input"
        type="search"
        placeholder="חיפוש סיפורים..."
        className="w-full bg-gray-100 border-transparent rounded-full p-2 pr-10 text-sm focus:ring-2 focus:ring-blue-300 focus:bg-white transition"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={() => setIsSearchFocused(true)}
        onBlur={() => setTimeout(() => setIsSearchFocused(false), 150)} // Delay to allow click on suggestion
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showSuggestions}
        aria-controls="search-suggestions"
      />
      <button type="submit" aria-label="בצע חיפוש" className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400">
        <Search />
      </button>
      {showSuggestions && (
        <div
          id="search-suggestions"
          role="listbox"
          className="absolute top-full left-0 right-0 mt-2 bg-white border rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto"
        >
          {searchSuggestions.map(story => (
            <Link
              key={story.id}
              to={`/story/${story.id}`}
              role="option"
              className="block w-full text-right px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
              onClick={() => setSearchSuggestions([])}
            >
              {story.title}
            </Link>
          ))}
        </div>
      )}
    </form>
  )}

  return (
    <header className="border-b bg-white" dir="rtl">
      <div className="max-w-6xl mx-auto px-4">
        {/* Top row */}
        <div className="flex items-center justify-between md:justify-start h-16 gap-4">
          <button
            // Hamburger button
            className="md:hidden p-2 rounded hover:bg-gray-100 flex-shrink-0"
            aria-label={open ? 'סגור תפריט' : 'פתח תפריט'}
            onClick={() => setOpen(v => !v)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* לוגו */}
          <Link to="/" className="shrink-0" aria-label="עמוד הבית">
            <img src={logoUrl} alt="סיפורים – דף הבית" className="w-10 h-10 object-contain" />
          </Link>

          {/* Mobile search */}
          <div className="flex-1 md:hidden">
            {renderSearch()}
          </div>

          {/* ניווט ראשי */}
          <nav className="hidden md:flex items-center gap-6">
            {links.map((l) => (
              <Link key={l.href} to={l.href} className="text-sm text-gray-700 hover:text-blue-600 whitespace-nowrap">{l.label}</Link>
            ))}
          </nav>
        </div>

      </div>

      {open && ( // Mobile menu
        <div className="md:hidden border-t bg-white">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-3">
            {links.map((l) => (
              <Link key={l.href} to={l.href} className="block py-1 text-gray-700 hover:text-blue-600" onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
            {user && (
              <Link to="/admin" className="block py-1 text-gray-700 hover:text-blue-600 font-semibold" onClick={() => setOpen(false)}>
                ניהול
              </Link>
            )}
            {/* Mobile date */}
            <div className="md:hidden pt-2 mt-2 border-t text-center text-sm text-gray-500">
              {hebDate}
            </div>
          </div>
        </div>
      )}

      {/* Date row */}
      <div className="max-w-6xl mx-auto px-4 pb-2 border-t md:border-t-0">
        <div className="text-sm text-gray-600 text-center flex items-center justify-center md:justify-start gap-4 flex-wrap">
          {/* Desktop search */}
          <div className="hidden md:block">
            {renderSearch('md:order-none')}
          </div>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span>{hebDate}</span>
            {memorialText && <span className="text-gray-500">|</span>}
            {memorialText && <span>לעילוי נשמת: <span className="font-semibold">{memorialText}</span></span>}
          </div>
        </div>
      </div>
    </header>
  )
}
