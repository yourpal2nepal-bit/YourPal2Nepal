-- Blog seed: Food You Absolutely Must Try in Nepal
-- Run after 025_blog_posts_foundation.sql and 038_blog_post_sections_foundation.sql.
-- Cover image and section image URLs can be added later from admin-web.

insert into public.blog_posts (
  slug,
  title,
  excerpt,
  category,
  author_name,
  read_time,
  cover_image_url,
  cover_image_alt,
  content_blocks,
  content_sections,
  status,
  published_at
)
values
(
  'food-you-absolutely-must-try-in-nepal',
  'Food You Absolutely Must Try in Nepal',
  'Nepal is not just mountains and temples. Start with the food we actually eat — from momo and Newari dishes to laphing, sukuti, and Thakali khana.',
  'Food & Local Life',
  'Pree',
  '7 min read',
  null,
  'Signature Nepali foods served across Kathmandu and beyond',
  jsonb_build_array(
    'Nepal isn’t just about mountains and temples. If you really want to understand the place, start with the food.',
    'Not the hotel buffets. Not the polished tourist versions. The real food. The kind we actually eat.',
    'Here’s where to begin:'
  ),
  jsonb_build_array(
    jsonb_build_object(
      'heading', 'Momo (this is everyday life here)',
      'body', jsonb_build_array(
        'Momo is my everyday food when I am in Nepal. It is what we eat when we are confused about what to eat.',
        'But it is more than that. Cooking momo at home is a whole activity. It is how families get together. Everyone sits around, folding momo, talking, laughing. It is as much about the moment as the food.',
        'If you are trying it outside, here is the truth. The more local the place looks, the better it usually tastes.',
        'Try buff momo, which is the most local version, and jhol momo, served in a spicy, tangy soup that completely changes the experience.',
        'Just walk into a busy local spot and order a plate. You will get it.'
      ),
      'image_url', null,
      'image_alt', 'Fresh momo served at a local restaurant in Nepal'
    ),
    jsonb_build_object(
      'heading', 'Newari Food (where the flavors get deeper)',
      'body', jsonb_build_array(
        'Newari food is one of the richest food cultures in Nepal, and it feels very different from everything else you will try.',
        'If you want a good place to explore it, go to Kirtipur. It has many popular Newari restaurants and the food there feels more rooted and authentic.',
        'Start with bara, a savory lentil pancake, chatamari, often called Nepali pizza, choila, spicy grilled meat with bold flavors, and khuwa yomari, a soft and sweet dessert.',
        'This is not mild food. It is layered, flavorful, and meant to be shared.'
      ),
      'image_url', null,
      'image_alt', 'A spread of Newari dishes on a shared table'
    ),
    jsonb_build_object(
      'heading', 'Buff Sukuti Sadheko (your beer’s best friend)',
      'body', jsonb_build_array(
        'This is my go to food with beer.',
        'Buff sukuti sadheko is dried buffalo meat mixed with spices, onions, chili, and oil. It is smoky, spicy, and a little addictive.',
        'Small warning. It is spicy. Order at your own risk.',
        'But if you like spicy food, it goes so well with beer that you will probably order it again.'
      ),
      'image_url', null,
      'image_alt', 'Buff sukuti sadheko served with onions and spices'
    ),
    jsonb_build_object(
      'heading', 'Laphing (you will either love it or not)',
      'body', jsonb_build_array(
        'This is one of my personal favorites.',
        'But I will be honest. It is not something everyone likes. It really depends on your taste buds. Still, try it and decide for yourself.',
        'You will find some of the best laphing around Boudha.',
        'Order dry laphing and jhol laphing. And here is a small pro tip. If you are at a laphing place, chances are they also sell keema noodles. Order a plate.',
        'Both are great if you enjoy spicy food.'
      ),
      'image_url', null,
      'image_alt', 'A plate of laphing served spicy in Nepal'
    ),
    jsonb_build_object(
      'heading', 'Khuwa Baraf (pure nostalgia)',
      'body', jsonb_build_array(
        'This one brings back childhood.',
        'We used to have this during hot summer days, and I still have not found another ice popsicle that beats the taste of it.',
        'It is creamy, simple, and somehow always hits.',
        'You can usually find it in local shops around Bhaktapur, Patan, and Basantapur.',
        'Just one thing to note. It is dairy based. If you are lactose intolerant, keep that in mind.'
      ),
      'image_url', null,
      'image_alt', 'Traditional khuwa baraf sold at a local shop in Nepal'
    ),
    jsonb_build_object(
      'heading', 'Thakali Khana Set (the real Nepali diet)',
      'body', jsonb_build_array(
        'There is a saying in Nepal. Dal bhaat power, 24 hours. And honestly, it is not wrong.',
        'Most of us grow up eating dal bhaat twice a day, almost every day. If there is a secret to Nepali longevity, it might just be this.',
        'A Thakali khana set gives you everything: carbs, protein, greens, pickles, curry.',
        'It is simple, balanced, and very satisfying. And yes, you can refill almost everything.'
      ),
      'image_url', null,
      'image_alt', 'A full Thakali khana set with rice, lentils, vegetables, and sides'
    ),
    jsonb_build_object(
      'heading', 'Titaura (you will understand later)',
      'body', jsonb_build_array(
        'Titaura is one of those things you just have to try.',
        'It is sweet, sour, spicy, all at once.',
        'And I can confidently say this for most Nepali girls. We crave this at least once a month.',
        'You might be confused at first. But give it a moment.'
      ),
      'image_url', null,
      'image_alt', 'Titaura candies and snacks popular in Nepal'
    ),
    jsonb_build_object(
      'heading', 'Final note',
      'body', jsonb_build_array(
        'You can visit Nepal and see beautiful places. Or you can experience it.',
        'Food is a good place to start.'
      ),
      'image_url', null,
      'image_alt', 'A local meal shared in Nepal'
    )
  ),
  'published',
  '2026-04-25T11:00:00+05:45'
)
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  category = excluded.category,
  author_name = excluded.author_name,
  read_time = excluded.read_time,
  cover_image_url = excluded.cover_image_url,
  cover_image_alt = excluded.cover_image_alt,
  content_blocks = excluded.content_blocks,
  content_sections = excluded.content_sections,
  status = excluded.status,
  published_at = excluded.published_at,
  updated_at = now();
