// Short snippets from Hasan's stack. The board fits 35 characters a line, so keep every line within that.

export interface ISnippet {
  file: string
  code: string
}

export const SNIPPETS: ISnippet[] = [
  {
    file: 'greeting.tsx',
    code: `export function Greeting() {
  const name = useName()
  return <h1>hi, {name}</h1>
}`,
  },
  {
    file: 'clock.tsx',
    code: `useEffect(() => {
  const id = setInterval(tick)
  return () => clearInterval(id)
}, [])`,
  },
  {
    file: 'api.ts',
    code: `const res = await fetch(url)
if (!res.ok) throw new Error()
const data = await res.json()`,
  },
  {
    file: 'user.ts',
    code: `type User = {
  id: number
  name: string
}`,
  },
  {
    file: 'cart.ts',
    code: `const total = items.reduce(
  (sum, i) => sum + i.price,
  0,
)`,
  },
  {
    file: 'apps.tsx',
    code: `const query = useQuery({
  queryKey: ['apps'],
  queryFn: getApps,
})`,
  },
  {
    file: 'score.ts',
    code: `if (score > best) {
  best = score
  save(name, best)
}`,
  },
  {
    file: 'web.php',
    code: `Route::get('/apps', function () {
    return App::latest()->get();
});`,
  },
  {
    file: 'UserController.php',
    code: `$user = User::create([
    'name' => $request->name,
]);`,
  },
  {
    file: 'migration.php',
    code: `$table->id();
$table->string('name');
$table->timestamps();`,
  },
  {
    file: 'AppQuery.php',
    code: `$apps = App::query()
    ->where('live', true)
    ->orderBy('name')
    ->get();`,
  },
  {
    file: 'list.blade.php',
    code: `foreach ($apps as $app) {
    echo $app->name;
}`,
  },
  {
    file: 'App.kt',
    code: `data class App(
    val name: String,
    val rating: Double,
)`,
  },
  {
    file: 'Greet.kt',
    code: `fun greet(name: String) =
    "hi, $name"`,
  },
  {
    file: 'Filter.kt',
    code: `val live = apps
    .filter { it.isLive }
    .sortedBy { it.name }`,
  },
  {
    file: 'Title.kt',
    code: `@Composable
fun Title(text: String) {
    Text(text, fontSize = 24.sp)
}`,
  },
  {
    file: 'AppsViewModel.kt',
    code: `viewModelScope.launch {
    val apps = repo.fetch()
    _state.value = apps
}`,
  },
  {
    file: 'top5.sql',
    code: `SELECT name, score
FROM leaderboards
ORDER BY score DESC
LIMIT 5;`,
  },
  {
    file: 'rating.sql',
    code: `UPDATE apps
SET rating = 4.8
WHERE name = 'FitBurn';`,
  },
  {
    file: 'reviews.sql',
    code: `SELECT a.name, COUNT(*)
FROM apps a
JOIN reviews r ON r.app = a.id
GROUP BY a.name;`,
  },
  {
    file: 'ship.sh',
    code: `git checkout -b feat/games
git commit -m "add games"
git push origin HEAD`,
  },
  {
    file: 'setup.sh',
    code: `php artisan make:model App -m
php artisan migrate`,
  },
  {
    file: 'deploy.sh',
    code: `npm install
npm run build
npx vercel --prod`,
  },
]
