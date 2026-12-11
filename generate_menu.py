import json

categories = [
  {"id": "soups", "name": "Soups", "icon": "🍲", "description": "Warm comforting bowls, freshly brewed", "itemCount": 9},
  {"id": "eggitarians", "name": "Eggitarians", "icon": "🍳", "description": "Crispy & spicy protein bites", "itemCount": 5},
  {"id": "veg-starters", "name": "Veg Starters & Snacks", "icon": "🥦", "description": "Crisp corn, paneer 65 & loaded fries", "itemCount": 22},
  {"id": "nonveg-starters", "name": "Non-Veg Starters", "icon": "🍗", "description": "Chicken 65, dragon chicken & lollipops", "itemCount": 19},
  {"id": "seafood", "name": "Seafood Starters", "icon": "🦐", "description": "Crispy Apollo fish & loose prawns", "itemCount": 7},
  {"id": "sandwiches", "name": "Sandwiches & Garlic Bread", "icon": "🥪", "description": "Grilled paninis & stuffed garlic breads", "itemCount": 18},
  {"id": "burgers", "name": "Burgers", "icon": "🍔", "description": "Soft toasted buns, fresh patties & cheese", "itemCount": 15},
  {"id": "fried-chicken", "name": "Crispy Fried Chicken", "icon": "🍗", "description": "Golden crunchy chicken & boneless strips", "itemCount": 7},
  {"id": "pasta", "name": "Pasta", "icon": "🍝", "description": "Alfredo red sauce penne & white cheese macaroni", "itemCount": 6},
  {"id": "wraps", "name": "Wraps & Rolls", "icon": "🌯", "description": "Warm grilled tortillas with fillings", "itemCount": 10},
  {"id": "maggi", "name": "Maggi Specials", "icon": "🍜", "description": "Desi street-style spiced Maggi bowls", "itemCount": 8},
  {"id": "pizza", "name": "Sourdough Pizzas", "icon": "🍕", "description": "Stone-deck oven baked with S / M / L sizes", "itemCount": 19},
  {"id": "noodles", "name": "Indo-Chinese Noodles", "icon": "🥢", "description": "Wok-tossed noodles with house schezwan", "itemCount": 16},
  {"id": "fried-rice", "name": "Wok Fried Rice", "icon": "🍚", "description": "Aromatic basmati fried rice & rice bowls", "itemCount": 21},
  {"id": "shakes", "name": "Thick Shakes & Mojitos", "icon": "🥤", "description": "Ferrero, Oreo & fresh mint coolers", "itemCount": 22},
  {"id": "beverages", "name": "Coolers & Red Bull Refresher", "icon": "🍹", "description": "Chilled mocktails & energy sparklers", "itemCount": 10},
  {"id": "desserts", "name": "Bakehouse Desserts & Jars", "icon": "🍰", "description": "Tiramisu, Tres Leches, brownies & cupcakes", "itemCount": 17},
  {"id": "biryani", "name": "Party Catering & Biryani", "icon": "🥘", "description": "Authentic Dum Biryani for parties & events", "itemCount": 2},
]

# We will generate a rich typed TypeScript file for cake-roven-menu.ts
print("Categories count:", len(categories))
