const TEAM = [
  {
    name: 'הרב ירון דותן',
    role: 'הקול והלב של הסיפורים',
    description:
      'איש חינוך ותיק וחסיד חב"ד, שמפיח חיים בסיפורי המורשת היהודית בקולו המיוחד והמרגיע. הרב ירון הוא היוזם והיוצר של מאגר הסיפורים.',
  },
  {
    name: "ר' יוסי לוי",
    role: 'המוביל הטכנולוגי של המיזם',
    description:
      'יזם ומפתח אתרים, שזיהה את הפוטנציאל והפך אוסף הקלטות לאתר אינטרנט מודרני ונגיש, המשרת אלפי משפחות ברחבי העולם.',
  },
]

const story = `הכל התחיל בלב תקופת הקורונה. בין סגר לסגר, כשכולנו חיפשנו תוכן איכותי ומרגיע לילדים, הרב ירון דותן, איש חינוך ותיק, החליט לעשות מעשה. הוא החל להקליט בקולו החם סיפורי צדיקים וסיפורים חסידיים מלאי השראה, והפיץ אותם בקבוצות וואטסאפ.

התגובות היו נלהבות. הורים וילדים ציפו לסיפור היומי, שהפך לרגע של נחת ושלווה לפני השינה.

ר' יוסי לוי, יזם ואיש טכנולוגיה, נתקל באוצר הזה והבין מיד – הסיפורים האלה צריכים להגיע לכל בית יהודי בעולם. הוא חבר לרב ירון, ויחד, בהתנדבות מלאה ומתוך תחושת שליחות, הם הקימו את אתר 'סיפורים'. המטרה הייתה פשוטה: להנגיש את הסיפורים המופלאים האלה לכולם, בחינם, בכל זמן ומכל מקום.`

export function Component() {
  return (
    <section className="bg-gray-50" dir="rtl">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="order-2 md:order-1">
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">הסיפור שלנו</h1>
            <p className="mt-4 text-gray-700 whitespace-pre-line">{story}</p>
          </div>
          <div className="order-1 md:order-2">
            <img src="/logo.png" alt="הסיפור של סיפורים" className="rounded-2xl shadow-lg w-full h-auto max-h-80 object-contain bg-white p-4" />
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">הצוות שמאחורי הסיפורים</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TEAM.map((member) => (
              <div key={member.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
                <h3 className="text-xl font-semibold text-gray-900">{member.name}</h3>
                <p className="text-sm text-blue-600 font-medium">{member.role}</p>
                <p className="mt-2 text-gray-700">{member.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <a href="/stories" className="inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-2 text-white text-sm font-medium shadow hover:bg-blue-700 transition">
            להאזנה לכל הסיפורים
          </a>
        </div>
      </div>
    </section>
  )
}
