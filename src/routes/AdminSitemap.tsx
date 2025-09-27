import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react'

const staticPages = [
  { path: '/', title: 'דף הבית', description: 'עמוד הכניסה הראשי של האתר.' },
  { path: '/stories', title: 'כל הסיפורים', description: 'רשימת כל הסיפורים עם סינון וגלילה אינסופית.' },
  { path: '/series', title: 'כל הסדרות', description: 'רשימת כל סדרות הסיפורים.' },
  { path: '/drive', title: 'סיפורים ברצף לנסיעה', description: 'מצב נסיעה עם השמעה אקראית של סיפורים.' },
  { path: '/about', title: 'אודות', description: 'הסיפור שמאחורי האתר והצוות.' },
  { path: '/ilui', title: 'לעילוי נשמת', description: 'רשימת הנצחות.' },
  { path: '/contact', title: 'צור קשר', description: 'טופס ליצירת קשר עם צוות האתר.' },
  { path: '/faq', title: 'שאלות נפוצות', description: 'שאלות ותשובות על השימוש באתר.' },
  { path: '/my-playlists', title: 'רשימות ההשמעה שלי', description: 'ניהול רשימות השמעה אישיות (למשתמשים מחוברים).' },
  { path: '/login', title: 'התחברות', description: 'דף התחברות למערכת הניהול.' },
]

const dynamicPages = [
  { path: '/story/:id', title: 'דף סיפור', description: 'תבנית לדף המציג סיפור בודד.' },
  { path: '/series/:id', title: 'דף סדרה', description: 'תבנית לדף המציג סדרה בודדת ופרקיה.' },
  { path: '/playlist/:id', title: 'דף רשימת השמעה', description: 'תבנית לדף המציג רשימת השמעה אישית.' },
]

export function Component() {
  return (
    <section className="p-6 space-y-8" dir="rtl">
      <h1 className="text-2xl font-bold">מפת אתר</h1>

      <div>
        <h2 className="text-xl font-semibold mb-4 border-b pb-2">דפים סטטיים</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staticPages.map(page => (
            <div key={page.path} className="p-4 border rounded-xl bg-white shadow-sm">
              <Link to={page.path} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between group">
                <h3 className="font-semibold text-lg group-hover:underline">{page.title}</h3>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </Link>
              <p className="text-sm text-gray-600 mt-1">{page.description}</p>
              <p className="text-xs text-gray-400 mt-2 font-mono">{page.path}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 border-b pb-2">תבניות דפים דינמיים</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dynamicPages.map(page => (
            <div key={page.path} className="p-4 border rounded-xl bg-white shadow-sm">
              <h3 className="font-semibold text-lg">{page.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{page.description}</p>
              <p className="text-xs text-gray-400 mt-2 font-mono">{page.path}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}