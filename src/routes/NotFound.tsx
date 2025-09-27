import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

export function Component() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/stories?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6" dir="rtl">
      <h1 className="text-6xl font-bold text-blue-600">404</h1>
      <h2 className="mt-4 text-2xl font-semibold text-gray-800">אופס! הדף לא נמצא</h2>
      <p className="mt-2 text-gray-600 max-w-md">
        נראה שהדף שחיפשתם הועבר, נמחק או שלא היה קיים מלכתחילה.
      </p>

      <form onSubmit={handleSearch} className="relative mt-8 w-full max-w-sm">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="נסו לחפש סיפור..."
          className="w-full rounded-full border-2 border-gray-300 bg-white py-2.5 pr-12 pl-4 focus:border-blue-500 focus:ring-blue-500"
        />
        <button type="submit" className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500">
          <Search className="h-5 w-5" />
        </button>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <Link to="/" className="text-blue-600 hover:underline">חזרה לדף הבית</Link>
        <Link to="/stories" className="text-blue-600 hover:underline">כל הסיפורים</Link>
        <Link to="/series" className="text-blue-600 hover:underline">סדרות</Link>
        <Link to="/contact" className="text-blue-600 hover:underline">צור קשר</Link>
      </div>
    </div>
  )
}