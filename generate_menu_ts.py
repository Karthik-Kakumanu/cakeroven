import json

items_data = [
    # Soups
    ("Tomato Soup", 199, "soups", "veg", "Rich roasted tomato puree simmered with fresh herbs, butter cream and crunchy herb croutons.", "photo-1547592180-85f173990554", False, False),
    ("Sweet Corn Soup (Veg)", 169, "soups", "veg", "Creamy golden sweet corn kernels simmered in vegetable broth with white pepper.", "photo-1547592180-85f173990554", False, False),
    ("Sweet Corn Soup (Chicken)", 199, "soups", "non-veg", "Tender shredded chicken and sweet corn in a warm velvety egg-drop chicken broth.", "photo-1547592180-85f173990554", False, False),
    ("Manchow Soup (Veg)", 179, "soups", "veg", "Indo-Chinese spicy garlic broth packed with finely diced veggies, served with crispy fried noodles.", "photo-1547592180-85f173990554", True, True),
    ("Manchow Soup (Chicken)", 199, "soups", "non-veg", "Spicy Indo-Chinese chicken broth with ginger, garlic, coriander and crowned with crunchy noodles.", "photo-1547592180-85f173990554", True, True),
    ("Broccoli Soup (Veg)", 179, "soups", "veg", "Velvety fresh broccoli florets slow-simmered with almond cream and black pepper.", "photo-1547592180-85f173990554", False, False),
    ("Broccoli Soup (Chicken)", 219, "soups", "non-veg", "Delicate roasted broccoli cream soup enriched with poached chicken morsels.", "photo-1547592180-85f173990554", False, False),
    ("Hot & Sour Soup (Veg)", 179, "soups", "veg", "Tangy, fiery broth with bamboo shoots, mushrooms, tofu and crushed red chillies.", "photo-1547592180-85f173990554", True, False),
    ("Hot & Sour Soup (Chicken)", 199, "soups", "non-veg", "Classic spicy-sour chicken broth with shredded vegetables and egg ribbons.", "photo-1547592180-85f173990554", True, False),

    # Eggitarians
    ("Chilli Egg", 249, "eggitarians", "egg", "Crispy batter-fried boiled eggs tossed in spicy Indo-Chinese chilli-garlic soya sauce.", "photo-1525351484163-7529414344d8", True, True),
    ("Egg Manchurian", 249, "eggitarians", "egg", "Golden fried egg dumplings tossed in tangy Manchurian cilantro gravy.", "photo-1525351484163-7529414344d8", False, False),
    ("Egg 65", 249, "eggitarians", "egg", "Spicy South Indian style egg cubes tossed with curry leaves, crushed garlic and green chillies.", "photo-1525351484163-7529414344d8", True, True),
    ("Crispy Egg", 279, "eggitarians", "egg", "Crumb-coated spiced boiled eggs fried golden, served with mint mayo dip.", "photo-1525351484163-7529414344d8", False, False),
    ("Special Cashew Egg", 299, "eggitarians", "egg", "Rich roasted cashews and crispy egg bites wok-tossed in Guntur spicy masala.", "photo-1525351484163-7529414344d8", True, True),

    # Veg Starters & Snacks
    ("French Fries", 149, "veg-starters", "veg", "Crispy golden salted potato fries served with house dip.", "photo-1576107232684-1279f3908594", False, False),
    ("Peri Peri Fries", 189, "veg-starters", "veg", "Crispy fries dusted with fiery African bird's eye chilli seasoning.", "photo-1576107232684-1279f3908594", True, True),
    ("Masala Fries", 199, "veg-starters", "veg", "Golden fries coated in desi chatpata spice mix and fresh coriander.", "photo-1576107232684-1279f3908594", False, False),
    ("Veg Fingers", 239, "veg-starters", "veg", "Crumbed vegetable croquettes fried until shatteringly crisp, served with cocktail dip.", "photo-1576107232684-1279f3908594", False, False),
    ("Veg Manchurian", 219, "veg-starters", "veg", "Crispy vegetable balls tossed in rich dark soy, ginger, and spring onions.", "photo-1585032226651-759b368d7246", False, True),
    ("Gobi Manchurian", 219, "veg-starters", "veg", "Crunchy cauliflower florets wok-tossed in tangy garlic Manchurian glaze.", "photo-1585032226651-759b368d7246", False, False),
    ("Chilli Baby Corn", 249, "veg-starters", "veg", "Tender baby corn spears crisped up and tossed with capsicum and spicy chilli sauce.", "photo-1585032226651-759b368d7246", True, False),
    ("Baby Corn Manchurian", 249, "veg-starters", "veg", "Golden baby corn wok-fried with scallions and savory soy Manchurian sauce.", "photo-1585032226651-759b368d7246", False, False),
    ("Chilli Mushroom", 279, "veg-starters", "veg", "Fresh button mushrooms coated and tossed with bell peppers and green chillies.", "photo-1546069901-ba9599a7e63c", True, False),
    ("Cashew Paneer", 279, "veg-starters", "veg", "Soft Malai paneer cubes and crunchy whole cashews tossed in Andhra spiced gravy.", "photo-1567188040759-fb8a883dc6d8", False, True),
    ("Mushroom 65", 279, "veg-starters", "veg", "Crispy fried mushrooms tempered with curry leaves, mustard seeds and yoghurt spices.", "photo-1546069901-ba9599a7e63c", True, False),
    ("Crispy Baby Corn", 289, "veg-starters", "veg", "Extra crunchy golden baby corn served with sweet chilli dipping sauce.", "photo-1585032226651-759b368d7246", False, False),
    ("Crispy Corn", 289, "veg-starters", "veg", "Sweet corn fried crisp and tossed with diced onions, lime juice and chaat seasoning.", "photo-1585032226651-759b368d7246", False, True),
    ("Salt & Pepper Mushroom", 289, "veg-starters", "veg", "Batter-crisped mushrooms tossed with crushed black pepper, sea salt and scallions.", "photo-1546069901-ba9599a7e63c", True, False),
    ("Chilli Paneer", 299, "veg-starters", "veg", "Succulent cottage cheese cubes wok-fried with crunchy capsicum, onions and dark chilli glaze.", "photo-1567188040759-fb8a883dc6d8", True, True),
    ("Paneer 65", 299, "veg-starters", "veg", "South Indian spiced paneer cubes fried golden and tossed with fragrant curry leaves.", "photo-1567188040759-fb8a883dc6d8", True, False),
    ("Paneer Majestic", 349, "veg-starters", "veg", "Signature Hyderabadi delicacy - strip-cut paneer simmered in creamy mint-curd sauce with green chillies.", "photo-1567188040759-fb8a883dc6d8", False, True),
    ("Veg Shangri-La", 349, "veg-starters", "veg", "Assorted exotic veggies tossed in sweet, spicy and sesame infused Shangri-La sauce.", "photo-1546069901-ba9599a7e63c", True, False),
    ("Kasturi Paneer", 349, "veg-starters", "veg", "Paneer cubes infused with fragrant dried fenugreek leaves and tandoori spices.", "photo-1567188040759-fb8a883dc6d8", False, False),
    ("Italian Veg Starter", 359, "veg-starters", "veg", "Herb-crusted roasted garden vegetables tossed in basil pesto, sun-dried tomatoes and olive oil.", "photo-1546069901-ba9599a7e63c", False, False),
    ("Mozzarella Cheese Sticks", 399, "veg-starters", "veg", "Gooey melted mozzarella encased in seasoned panko crumbs, served with marinara dip.", "photo-1531749668029-2db88e4276c7", False, True),
    ("Potato Cheese Balls", 399, "veg-starters", "veg", "Crispy potato croquettes bursting with molten cheddar cheese and jalapeño bits.", "photo-1531749668029-2db88e4276c7", False, False),

    # Non-Veg Starters
    ("Chicken Manchurian", 279, "nonveg-starters", "non-veg", "Boneless chicken dumplings tossed with chopped ginger, garlic and spring onions.", "photo-1562967914-608f82629710", False, True),
    ("Chilli Chicken", 279, "nonveg-starters", "non-veg", "The timeless classic - crispy boneless chicken chunks tossed with onions, green chillies and spicy soy.", "photo-1562967914-608f82629710", True, True),
    ("Chicken 65", 279, "nonveg-starters", "non-veg", "Authentic red-chilli marinated chicken bites tempered with aromatic curry leaves and mustard.", "photo-1562967914-608f82629710", True, True),
    ("Chicken 555", 299, "nonveg-starters", "non-veg", "Tender chicken strips coated in spicy curd-batter, fried and tossed with crushed garlic.", "photo-1562967914-608f82629710", True, False),
    ("Schezwan Chicken", 299, "nonveg-starters", "non-veg", "Fiery wok-tossed chicken chunks bathed in hot Schezwan pepper and garlic gravy.", "photo-1562967914-608f82629710", True, False),
    ("Maharaja Chicken", 319, "nonveg-starters", "non-veg", "Royal tender chicken cooked in rich cashew-cream masala and saffron spices.", "photo-1562967914-608f82629710", False, False),
    ("Chicken Majestic", 319, "nonveg-starters", "non-veg", "Hyderabadi legendary starter - strips of tender chicken in a delicate yoghurt-mint glaze.", "photo-1562967914-608f82629710", False, True),
    ("Chicken Shangri-La", 319, "nonveg-starters", "non-veg", "Crispy chicken tossed in sweet spicy Shangri-La sauce topped with toasted sesame.", "photo-1562967914-608f82629710", True, False),
    ("Hong Kong Chicken", 319, "nonveg-starters", "non-veg", "Tender chicken tossed with dried red chillies, cashew nuts and sweet-sour plum sauce.", "photo-1562967914-608f82629710", True, False),
    ("Chicken Cheese Balls", 329, "nonveg-starters", "non-veg", "Minced spiced chicken balls stuffed with gooey mozzarella, fried to a golden crunch.", "photo-1562967914-608f82629710", False, True),
    ("Italian Chicken Starter", 349, "nonveg-starters", "non-veg", "Succulent chicken breast tossed in garlic herb butter, oregano and balsamic reduction.", "photo-1562967914-608f82629710", False, False),
    ("Dragon Chicken", 349, "nonveg-starters", "non-veg", "Thin crispy chicken strips glazed in red chilli paste, honey, capsicum and cashews.", "photo-1562967914-608f82629710", True, True),
    ("Basket Chicken", 349, "nonveg-starters", "non-veg", "Chef's special crispy chicken assortment served in an edible crispy basket.", "photo-1562967914-608f82629710", False, False),
    ("Pepper Chicken", 349, "nonveg-starters", "non-veg", "South Indian style chicken dry-roasted with freshly crushed tellicherry black peppercorns.", "photo-1562967914-608f82629710", True, False),
    ("Chicken Drumsticks (3 Pcs)", 349, "nonveg-starters", "non-veg", "Crispy battered whole chicken drumsticks tossed in spicy barbecue glaze.", "photo-1562967914-608f82629710", False, True),
    ("Chicken Lollipop (5 Pcs)", 379, "nonveg-starters", "non-veg", "Frenched chicken winglets deep fried in spicy red batter, served with spicy garlic sauce.", "photo-1562967914-608f82629710", True, True),
    ("Kasturi Chicken", 379, "nonveg-starters", "non-veg", "Aromatic boneless chicken marinated in roasted fenugreek leaves, cream and spices.", "photo-1562967914-608f82629710", False, False),
    ("Garlic Chicken", 379, "nonveg-starters", "non-veg", "Roasted chicken morsels drenched in burnt garlic butter and cracked pepper.", "photo-1562967914-608f82629710", False, False),
    ("Broccoli Chicken", 399, "nonveg-starters", "non-veg", "Fresh broccoli florets and tender chicken tossed together in oyster garlic reduction.", "photo-1562967914-608f82629710", False, False),

    # Seafood
    ("Crispy Fish", 349, "seafood", "non-veg", "Delicate fish fillets coated in seasoned batter and fried until ultra-crisp.", "photo-1519708227418-c8fd9a32b7a2", False, False),
    ("Fish Manchurian", 349, "seafood", "non-veg", "Fried fish cubes tossed in tangy Indo-Chinese Manchurian sauce with scallions.", "photo-1519708227418-c8fd9a32b7a2", False, False),
    ("Apollo Fish", 349, "seafood", "non-veg", "Legendary Andhra fish dish - boneless fish fillets spiced with curry leaves, curd and green chillies.", "photo-1519708227418-c8fd9a32b7a2", True, True),
    ("Fish Strips", 349, "seafood", "non-veg", "Golden breaded white fish fingers served with rich tartar dipping sauce.", "photo-1519708227418-c8fd9a32b7a2", False, False),
    ("Loose Prawns", 389, "seafood", "non-veg", "Juicy fresh prawns batter-fried and tossed with crispy garlic, curry leaves and green chillies.", "photo-1565680018434-b513d5e5fd47", True, True),
    ("Chilli Prawns", 399, "seafood", "non-veg", "Plump coastal prawns wok-tossed in fiery red chilli and dark soya reduction with capsicum.", "photo-1565680018434-b513d5e5fd47", True, False),
    ("Butter Garlic Prawns", 399, "seafood", "non-veg", "Jumbo prawns sautéed gently in rich garlic butter, finished with chopped parsley.", "photo-1565680018434-b513d5e5fd47", False, True),

    # Sandwiches & Garlic Bread
    ("Veg Grill Sandwich", 199, "sandwiches", "veg", "Triple-decker sandwich with cucumber, tomatoes, bell peppers and melted cheese toasted golden.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Fried Egg Sandwich", 199, "sandwiches", "egg", "Fluffy seasoned fried eggs layered with crisp lettuce, tomatoes and honey mustard mayo.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Corn & Spinach Sandwich", 219, "sandwiches", "veg", "Creamed spinach and sweet corn melted with mozzarella cheese between artisan grilled bread.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Crispy Mixed Veg Sandwich", 239, "sandwiches", "veg", "Crunchy vegetable patty with cheese slice, tomatoes and tandoori spread.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Spicy Paneer Sandwich", 249, "sandwiches", "veg", "Marinated spiced paneer tikka slices grilled with green mint chutney and mozzarella.", "photo-1528735602780-2552fd46c7af", True, True),
    ("Peri Peri Hot & Spicy Sandwich", 249, "sandwiches", "veg", "Fiery peri-peri spiced vegetables and jalapenos grilled to perfection.", "photo-1528735602780-2552fd46c7af", True, False),
    ("BBQ Paneer Sandwich", 249, "sandwiches", "veg", "Smoky barbecue marinated paneer cubes layered with caramelized onions and cheese.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Hot & Spicy Chicken Sandwich", 249, "sandwiches", "non-veg", "Shredded chicken tossed in fiery ghost-pepper sauce and creamy garlic mayo.", "photo-1528735602780-2552fd46c7af", True, False),
    ("Chilli Chicken Sandwich", 249, "sandwiches", "non-veg", "Indo-Chinese chilli chicken cubes stuffed in grilled bread with melted cheddar.", "photo-1528735602780-2552fd46c7af", True, False),
    ("Chicken Tikka Sandwich", 249, "sandwiches", "non-veg", "Charcoal roasted chicken tikka with onions, mint chutney and generous cheese.", "photo-1528735602780-2552fd46c7af", False, True),
    ("BBQ Chicken Sandwich", 259, "sandwiches", "non-veg", "Tender pulled chicken simmered in hickory barbecue glaze, toasted with cheddar.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Fried Egg Chicken Sandwich", 259, "sandwiches", "non-veg", "Spiced grilled chicken breast topped with a sunny fried egg and chipotle spread.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Fried Fish Sandwich", 269, "sandwiches", "non-veg", "Crispy fish fillet with crunchy coleslaw and house tartar sauce.", "photo-1528735602780-2552fd46c7af", False, False),
    ("Cake Roven Club Sandwich", 359, "sandwiches", "non-veg", "Grand three-layer club sandwich stacked with chicken tikka, fried egg, cheese and crisp lettuce.", "photo-1528735602780-2552fd46c7af", False, True),
    ("Cheese Garlic Bread", 209, "garlic-bread", "veg", "Freshly baked baguette slices toasted with herb garlic butter and bubbling mozzarella.", "photo-1573140247632-f8fd74997d5c", False, False),
    ("Veg Stuffed Garlic Bread", 229, "garlic-bread", "veg", "Golden baked garlic loaf loaded with sweet corn, jalapenos and creamy cheese filling.", "photo-1573140247632-f8fd74997d5c", False, False),
    ("Paneer Stuffed Garlic Bread", 249, "garlic-bread", "veg", "Garlic bread pocket stuffed with spiced paneer cubes and molten mozzarella.", "photo-1573140247632-f8fd74997d5c", False, True),
    ("Chicken Stuffed Garlic Bread", 279, "garlic-bread", "non-veg", "Signature garlic loaf bursting with spicy shredded chicken and mozzarella cheese.", "photo-1573140247632-f8fd74997d5c", False, True),

    # Burgers
    ("Aloo Tikki Burger", 139, "burgers", "veg", "Crispy spiced potato patty with sliced onions, tomatoes and tangy burger mayo.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Crispy Veg Burger", 169, "burgers", "veg", "Golden vegetable and corn patty with iceberg lettuce and secret sauce in a sesame bun.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Veg Cheese Burger", 169, "burgers", "veg", "Crunchy vegetable patty topped with melted American cheddar slice and pickles.", "photo-1568901346375-23c9450c58cd", False, True),
    ("Butter Mushroom Burger", 189, "burgers", "veg", "Sautéed button mushrooms in garlic herb butter with caramelized onions and Swiss cheese.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Fried Paneer Burger", 199, "burgers", "veg", "Thick cottage cheese slab batter-fried crisp, topped with coleslaw and spicy mayo.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Spicy Paneer Burger", 229, "burgers", "veg", "Chilli marinated paneer patty with jalapeño peppers and fiery sriracha mayo.", "photo-1568901346375-23c9450c58cd", True, False),
    ("BBQ Paneer Burger", 239, "burgers", "veg", "Smoky grilled paneer patty coated in honey barbecue glaze with crispy onion rings.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Cake Roven Special Veg Burger", 249, "burgers", "veg", "Double veg patty stacked with double cheese, sautéed mushrooms and house burger spread.", "photo-1568901346375-23c9450c58cd", False, True),
    ("Fried Egg Burger", 179, "burgers", "egg", "Seasoned fried egg patty topped with melted cheddar, lettuce and sweet relish.", "photo-1568901346375-23c9450c58cd", False, False),
    ("BBQ Chicken Burger", 219, "burgers", "non-veg", "Juicy grilled chicken patty glazed with tangy barbecue sauce and cheddar cheese.", "photo-1568901346375-23c9450c58cd", False, True),
    ("Chicken Tikka Burger", 219, "burgers", "non-veg", "Tandoori spiced chicken breast patty with mint mayo and crisp onion rings.", "photo-1568901346375-23c9450c58cd", False, False),
    ("Chilli Chicken Burger", 219, "burgers", "non-veg", "Crispy chicken patty tossed in Indo-Chinese chilli glaze, served with spicy mayo.", "photo-1568901346375-23c9450c58cd", True, False),
    ("Spicy Chicken Burger", 219, "burgers", "non-veg", "Fiery peri-peri marinated chicken breast with fresh jalapenos and pepper jack cheese.", "photo-1568901346375-23c9450c58cd", True, False),
    ("Fried Chicken Cheese Burger", 249, "burgers", "non-veg", "Signature crunchy fried chicken fillet topped with molten cheese sauce and pickles.", "photo-1568901346375-23c9450c58cd", False, True),
    ("Fried Fish Burger", 269, "burgers", "non-veg", "Golden crumbed fish fillet topped with lettuce and house tartar sauce.", "photo-1568901346375-23c9450c58cd", False, False),

    # Crispy Fried Chicken
    ("Crispy Fried Chicken (2 Pieces)", 209, "fried-chicken", "non-veg", "2 Pieces of fresh chicken pressure-fried with 11 secret herbs and spices until crunchy.", "photo-1626082927389-6cd097cdc6ec", False, True),
    ("Crispy Fried Chicken (4 Pieces)", 429, "fried-chicken", "non-veg", "4 Pieces of crunchy golden chicken, tender and juicy inside, served with dips.", "photo-1626082927389-6cd097cdc6ec", False, True),
    ("Crispy Fried Chicken (8 Pieces)", 649, "fried-chicken", "non-veg", "8 Pieces family pack of crispy fried chicken with garlic mayo and ketchup.", "photo-1626082927389-6cd097cdc6ec", False, False),
    ("Crispy Fried Chicken (12 Pieces Bucket)", 899, "fried-chicken", "non-veg", "Mega party bucket of 12 juicy fried chicken pieces with assortment of dips.", "photo-1626082927389-6cd097cdc6ec", False, True),
    ("Chicken Popcorn", 199, "fried-chicken", "non-veg", "Bite-sized tender chicken nuggets seasoned and fried until extra crunchy.", "photo-1626082927389-6cd097cdc6ec", False, True),
    ("Chicken Boneless Strips (4 Pcs)", 289, "fried-chicken", "non-veg", "Pure chicken breast strips coated in crisp panko crust, served with honey mustard dip.", "photo-1626082927389-6cd097cdc6ec", False, False),
    ("Chicken Fried Wings (4 Pcs)", 289, "fried-chicken", "non-veg", "Juicy chicken wings fried golden and dusted with peri peri seasoning.", "photo-1626082927389-6cd097cdc6ec", True, False),

    # Pasta
    ("Alfredo Red Sauce Penne Pasta (Veg)", 269, "pasta", "veg", "Penne pasta simmered in rich tomato marinara with garlic, fresh basil and parmesan cheese.", "photo-1621996346565-e3d5d6281292", False, True),
    ("Macaroni White Cheese Pasta (Veg)", 289, "pasta", "veg", "Classic macaroni drenched in decadent three-cheese white bechamel sauce.", "photo-1621996346565-e3d5d6281292", False, False),
    ("Mixed Sauce Pasta (Veg)", 339, "pasta", "veg", "Creamy pink sauce pasta combining roasted red tomato marinara with velvety white cream.", "photo-1621996346565-e3d5d6281292", False, True),
    ("Alfredo Red Sauce Penne Chicken Pasta", 339, "pasta", "non-veg", "Penne pasta tossed in herbed marinara sauce with sautéed chicken breast chunks.", "photo-1621996346565-e3d5d6281292", False, True),
    ("Macaroni White Cheese Chicken Pasta", 349, "pasta", "non-veg", "Rich and creamy macaroni white sauce pasta with tender chicken and melted mozzarella.", "photo-1621996346565-e3d5d6281292", False, False),
    ("Mixed Sauce Chicken Pasta", 389, "pasta", "non-veg", "Penne pasta in decadent blush pink sauce tossed with spiced chicken, bell peppers and herbs.", "photo-1621996346565-e3d5d6281292", False, True),

    # Wraps
    ("Classic Veg Wrap", 189, "wraps", "veg", "Flour tortilla rolled with crispy potato nuggets, diced tomatoes, onions and mint mayo.", "photo-1626700051175-6818013e1d4f", False, False),
    ("Butter Mushroom Wrap", 219, "wraps", "veg", "Sautéed garlic butter mushrooms rolled with crunchy lettuce and cheddar spread.", "photo-1626700051175-6818013e1d4f", False, False),
    ("Crispy Veg Wrap", 229, "wraps", "veg", "Golden vegetable croquettes wrapped with shredded veggies and spicy cocktail sauce.", "photo-1626700051175-6818013e1d4f", False, False),
    ("Peri Peri Cheese Wrap", 229, "wraps", "veg", "Spiced cottage cheese and vegetables dusted with peri peri seasoning and cheese sauce.", "photo-1626700051175-6818013e1d4f", True, False),
    ("Paneer Cheese Wrap", 259, "wraps", "veg", "Grilled spiced paneer cubes stuffed with capsicum and melted mozzarella cheese.", "photo-1626700051175-6818013e1d4f", False, True),
    ("Chilli Chicken Wrap", 229, "wraps", "non-veg", "Indo-Chinese chilli chicken cubes tossed with scallions and rolled in a grilled wrap.", "photo-1626700051175-6818013e1d4f", True, False),
    ("Chicken Tikka Wrap", 229, "wraps", "non-veg", "Charcoal spiced chicken tikka with pickled onions, mint chutney and cheese.", "photo-1626700051175-6818013e1d4f", False, True),
    ("BBQ Chicken Wrap", 229, "wraps", "non-veg", "Smoky barbecue shredded chicken with caramelized onions and cheddar sauce.", "photo-1626700051175-6818013e1d4f", False, False),
    ("Hot & Spicy Chicken Wrap", 229, "wraps", "non-veg", "Spicy chicken strips rolled with jalapeños and fiery hot sauce.", "photo-1626700051175-6818013e1d4f", True, False),
    ("Crunchy Chicken Wrap", 249, "wraps", "non-veg", "Crispy fried chicken breast strips with iceberg lettuce and sweet chilli mayo.", "photo-1626700051175-6818013e1d4f", False, True),

    # Maggi
    ("Veg Maggi", 199, "maggi", "veg", "Classic 2-minute noodles tossed with garden vegetables and aromatic Indian spices.", "photo-1612927601601-6638404737ce", False, False),
    ("Paneer Maggi", 229, "maggi", "veg", "Desi spiced Maggi loaded with soft paneer cubes and green peas.", "photo-1612927601601-6638404737ce", False, False),
    ("Cheese Maggi", 229, "maggi", "veg", "Hot spicy Maggi noodles draped in molten melted cheddar cheese sauce.", "photo-1612927601601-6638404737ce", False, True),
    ("Mushroom Maggi", 229, "maggi", "veg", "Sautéed button mushrooms and sweet corn simmered with masala Maggi noodles.", "photo-1612927601601-6638404737ce", False, False),
    ("Egg Maggi", 229, "maggi", "egg", "Scrambled egg and veggies stir-fried with fragrant street-style Maggi noodles.", "photo-1612927601601-6638404737ce", False, False),
    ("Chicken Maggi", 229, "maggi", "non-veg", "Juicy spiced shredded chicken simmered with classic masala Maggi.", "photo-1612927601601-6638404737ce", False, False),
    ("Chicken Cheese Maggi", 249, "maggi", "non-veg", "Tender chicken and molten cheese melted over steaming masala noodles.", "photo-1612927601601-6638404737ce", False, True),
    ("Chilli Chicken Maggi", 249, "maggi", "non-veg", "Fusion bowl of spicy Indo-Chinese chilli chicken tossed into Maggi noodles.", "photo-1612927601601-6638404737ce", True, True),

    # Indo-Chinese Noodles
    ("Veg Noodles", 199, "noodles", "veg", "Wok-tossed hakka noodles with julienne cabbage, carrots and spring onions.", "photo-1585032226651-759b368d7246", False, False),
    ("Street-Style Veg Noodles", 199, "noodles", "veg", "Spiced street cart style noodles tossed with green chillies and soya sauce.", "photo-1585032226651-759b368d7246", True, False),
    ("Schezwan Veg Noodles", 219, "noodles", "veg", "Spicy wok noodles tossed in fiery red Sichuan pepper sauce.", "photo-1585032226651-759b368d7246", True, False),
    ("Mushroom Noodles", 219, "noodles", "veg", "Fresh sliced mushrooms wok-tossed with delicate thin noodles and herbs.", "photo-1585032226651-759b368d7246", False, False),
    ("Ginger Capsicum Noodles", 219, "noodles", "veg", "Aromatic ginger and crunchy bell peppers stir-fried with thin wheat noodles.", "photo-1585032226651-759b368d7246", False, False),
    ("Hakka Veg Noodles", 229, "noodles", "veg", "Classic Cantonese style tossed noodles with white pepper and garden vegetables.", "photo-1585032226651-759b368d7246", False, True),
    ("Burnt Garlic Noodles", 229, "noodles", "veg", "Thin noodles infused with deeply roasted golden burnt garlic and scallions.", "photo-1585032226651-759b368d7246", False, False),
    ("Veg Manchurian Noodles", 249, "noodles", "veg", "Soft noodles tossed with crispy vegetable Manchurian balls and dark sauce.", "photo-1585032226651-759b368d7246", False, False),
    ("Paneer Noodles", 249, "noodles", "veg", "Cottage cheese cubes wok-fried with seasoned noodles and vegetables.", "photo-1585032226651-759b368d7246", False, False),
    ("Egg Noodles", 219, "noodles", "egg", "Fluffy scrambled egg ribbons wok-tossed with noodles, soy and white pepper.", "photo-1585032226651-759b368d7246", False, False),
    ("Chicken Noodles", 239, "noodles", "non-veg", "Tender chicken slices wok-tossed with noodles, cabbage and savory sauces.", "photo-1585032226651-759b368d7246", False, True),
    ("Street-Style Chicken Noodles", 239, "noodles", "non-veg", "Desi spicy street chicken noodles cooked on high flame with red chillies.", "photo-1585032226651-759b368d7246", True, False),
    ("Schezwan Chicken Noodles", 249, "noodles", "non-veg", "Fiery Schezwan sauce coated chicken strips tossed with long noodles.", "photo-1585032226651-759b368d7246", True, False),
    ("Burnt Garlic Chicken Noodles", 249, "noodles", "non-veg", "Aromatic roasted garlic bits and tender chicken tossed with silky noodles.", "photo-1585032226651-759b368d7246", False, False),
    ("Chicken Manchurian Noodles", 259, "noodles", "non-veg", "Crispy chicken Manchurian chunks tossed directly with seasoned wok noodles.", "photo-1585032226651-759b368d7246", False, False),
    ("Chicken Hakka Noodles", 259, "noodles", "non-veg", "Cantonese style tossed chicken noodles with light soy, white pepper and greens.", "photo-1585032226651-759b368d7246", False, True),

    # Wok Fried Rice
    ("Veg Fried Rice", 199, "fried-rice", "veg", "Aromatic long grain basmati rice wok-tossed with finely chopped garden vegetables.", "photo-1603133872878-684f208fb84b", False, False),
    ("Gobi Fried Rice", 219, "fried-rice", "veg", "Crispy spiced cauliflower florets tossed with seasoned fried rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Veg Manchurian Rice", 229, "fried-rice", "veg", "Vegetable Manchurian balls wok-fried with fragrant basmati rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Schezwan Fried Rice", 229, "fried-rice", "veg", "Fiery wok-tossed basmati rice spiced with homemade red Schezwan chili paste.", "photo-1603133872878-684f208fb84b", True, False),
    ("Jeera Fried Rice", 239, "fried-rice", "veg", "Fragrant basmati rice tempered with roasted cumin seeds, ghee and fresh coriander.", "photo-1603133872878-684f208fb84b", False, False),
    ("Burnt Garlic Fried Rice", 239, "fried-rice", "veg", "Aromatic fried rice infused with golden crisp roasted garlic flakes and scallions.", "photo-1603133872878-684f208fb84b", False, False),
    ("Mushroom Fried Rice", 249, "fried-rice", "veg", "Button mushrooms sautéed with herbs and tossed with fluffy basmati rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Corn Fried Rice", 249, "fried-rice", "veg", "Golden sweet corn kernels and vegetables stir-fried with fragrant rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Paneer Fried Rice", 259, "fried-rice", "veg", "Soft paneer cubes seasoned and tossed with vegetables in seasoned rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Fried Paneer Rice Bowl", 269, "fried-rice", "veg", "Crispy batter-fried paneer cubes served over a steaming bed of spiced fried rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Veg Kaju Fried Rice", 329, "fried-rice", "veg", "Rich roasted whole cashew nuts and vegetables tossed in fragrant ghee-infused rice.", "photo-1603133872878-684f208fb84b", False, True),
    ("Cake Roven Special Veg Rice", 329, "fried-rice", "veg", "Chef's signature fried rice loaded with paneer, baby corn, mushrooms and cashews.", "photo-1603133872878-684f208fb84b", False, True),
    ("Egg Fried Rice", 219, "fried-rice", "egg", "Fluffy scrambled eggs wok-tossed with basmati rice, scallions and black pepper.", "photo-1603133872878-684f208fb84b", False, False),
    ("Chicken Fried Rice", 239, "fried-rice", "non-veg", "Tender chicken pieces and farm eggs wok-tossed with aromatic basmati rice.", "photo-1603133872878-684f208fb84b", False, True),
    ("Schezwan Chicken Fried Rice", 249, "fried-rice", "non-veg", "Fiery spicy rice wok-fried with chicken, egg and homemade Schezwan sauce.", "photo-1603133872878-684f208fb84b", True, False),
    ("Burnt Garlic Chicken Fried Rice", 249, "fried-rice", "non-veg", "Golden toasted garlic and succulent chicken tossed with fluffy seasoned rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Chicken Manchurian Fried Rice", 259, "fried-rice", "non-veg", "Succulent chicken Manchurian dumplings tossed directly into hot seasoned fried rice.", "photo-1603133872878-684f208fb84b", False, False),
    ("Chicken 65 Fried Rice", 289, "fried-rice", "non-veg", "Iconic spicy Chicken 65 bites combined with fragrant egg fried rice.", "photo-1603133872878-684f208fb84b", True, True),
    ("Chicken Popcorn Rice (Spicy)", 299, "fried-rice", "non-veg", "Crispy spiced chicken popcorn piled on top of wok-fried rice with chilli drizzle.", "photo-1603133872878-684f208fb84b", True, False),
    ("Prawns Fried Rice", 369, "fried-rice", "non-veg", "Fresh coastal prawns sautéed in garlic butter and tossed with aromatic fried rice.", "photo-1603133872878-684f208fb84b", False, True),
    ("Cake Roven Special Non-Veg Rice", 379, "fried-rice", "non-veg", "Grand mix of chicken, egg, prawns and cashews tossed in chef's special spice blend.", "photo-1603133872878-684f208fb84b", False, True),

    # Thick Shakes & Mojitos
    ("Vanilla Wow Shake", 189, "shakes", "veg", "Rich velvety Madagascar vanilla ice cream blended thick with whole dairy milk.", "photo-1572490122747-3968b75cc699", False, False),
    ("Strawberry Shake", 189, "shakes", "veg", "Sweet strawberry puree blended thick with ice cream and fresh strawberry swirls.", "photo-1572490122747-3968b75cc699", False, False),
    ("Melty Chocolate Shake", 199, "shakes", "veg", "Decadent Dutch cocoa and melted milk chocolate blended into a rich creamy shake.", "photo-1572490122747-3968b75cc699", False, True),
    ("Masti Mango Shake", 199, "shakes", "veg", "Alphonso mango pulp blended with rich vanilla cream and crushed ice.", "photo-1572490122747-3968b75cc699", False, False),
    ("Black Currant Blast Shake", 199, "shakes", "veg", "Tangy and sweet wild blackcurrant crush blended with creamy vanilla ice cream.", "photo-1572490122747-3968b75cc699", False, False),
    ("Blueberry Breeze Shake", 199, "shakes", "veg", "Plump wild blueberries blended thick with yogurt and dairy ice cream.", "photo-1572490122747-3968b75cc699", False, False),
    ("Crunchy Butterscotch Shake", 199, "shakes", "veg", "Caramelized butterscotch praline nuggets blended into smooth creamy shake.", "photo-1572490122747-3968b75cc699", False, False),
    ("American Dry Fruits Shake", 199, "shakes", "veg", "Almonds, cashews, raisins and dates blended into a thick energizing shake.", "photo-1572490122747-3968b75cc699", False, False),
    ("Caramel Nuts Shake", 199, "shakes", "veg", "Golden salted caramel sauce blended with roasted crunchy nut praline.", "photo-1572490122747-3968b75cc699", False, False),
    ("Dry Fruits Shake", 229, "shakes", "veg", "Premium dry fruits and saffron-infused milk blended into a wholesome thick shake.", "photo-1572490122747-3968b75cc699", False, False),
    ("Killing KitKat Shake", 259, "shakes", "veg", "Crispy KitKat wafer bars crushed and blended into rich chocolate shake with waffle bits.", "photo-1572490122747-3968b75cc699", False, True),
    ("Oreo Wonder Shake", 259, "shakes", "veg", "Dark Oreo cookies blended thick with vanilla cream and chocolate cookie crumbs.", "photo-1572490122747-3968b75cc699", False, True),
    ("Ferrero Rocher Shake", 289, "shakes", "veg", "Whole Ferrero Rocher hazelnut truffles blended with Nutella chocolate cream.", "photo-1572490122747-3968b75cc699", False, True),
    ("Brownie Shake", 289, "shakes", "veg", "Fudge chocolate brownie baked in-house, blended thick with chocolate gelato.", "photo-1572490122747-3968b75cc699", False, True),
    ("Red Velvet Shake", 289, "shakes", "veg", "Crumbly red velvet sponge blended with sweet cream cheese frosting and milk.", "photo-1572490122747-3968b75cc699", False, False),
    ("Fantasy Shake", 289, "shakes", "veg", "Chef's dream combo of brownie, Oreo, nuts and Belgian chocolate sauce.", "photo-1572490122747-3968b75cc699", False, True),
    ("Virgin Mojito", 169, "shakes", "veg", "Crisp muddled garden mint, fresh lime wedges, sparkling soda and crystal ice.", "photo-1513558161293-cdaf765ed2fd", False, True),
    ("Blood Orange Mojito", 179, "shakes", "veg", "Zesty blood orange citrus crush with fresh mint leaves and sparkling soda.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Lovely Lychee Mojito", 189, "shakes", "veg", "Sweet lychee nectar muddled with mint, lemon and refreshing fizz.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Bubblegum Mojito", 189, "shakes", "veg", "Fun bubblegum syrup with fresh mint, lime and sparkling bubbles.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Raspberry Mojito", 189, "shakes", "veg", "Tart raspberry puree muddled with mint leaves and crushed ice.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Cranberry Mojito", 189, "shakes", "veg", "Crisp cranberry juice with fresh mint, lime juice and sparkling soda.", "photo-1513558161293-cdaf765ed2fd", False, False),

    # Coolers & Lemonades
    ("Blue Ocean Lemonade", 179, "beverages", "veg", "Electric blue curacao syrup with freshly squeezed lemon juice and chilled soda.", "photo-1513558161293-cdaf765ed2fd", False, True),
    ("Red Angel Lemonade", 189, "beverages", "veg", "Crimson strawberry lemonade infused with aromatic basil seeds.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Watermelon Lemonade", 189, "beverages", "veg", "Fresh cold-pressed watermelon juice balanced with tangy lime and mint.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Green Apple Lemonade", 189, "beverages", "veg", "Crisp green apple syrup with zesty lemonade and crushed ice.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Mango Lemonade", 189, "beverages", "veg", "Tropical mango pulp with fresh lemon and a pinch of rock salt.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Black Panda Cooler", 250, "beverages", "veg", "Dark roasted coffee extract paired with cola, vanilla and crushed ice.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Red Bull Cooler", 250, "beverages", "veg", "Chilled Red Bull energy drink served with fresh lime, mint and ice spheres.", "photo-1513558161293-cdaf765ed2fd", False, True),
    ("Green Apple Red Bull", 269, "beverages", "veg", "Tart green apple syrup crowned with chilled Red Bull and fresh mint.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Watermelon Red Bull", 269, "beverages", "veg", "Sweet watermelon crush energized with cold Red Bull.", "photo-1513558161293-cdaf765ed2fd", False, False),
    ("Strawberry Red Bull", 269, "beverages", "veg", "Ripe strawberry infusion topped with sparkling Red Bull energy.", "photo-1513558161293-cdaf765ed2fd", False, False),

    # Bakehouse Desserts & Jars
    ("Classic Glazed Donut", 90, "desserts", "veg", "Pillowy brioche donut coated in vanilla sugar glaze.", "photo-1551024506-0bccd828d307", False, False),
    ("Honey Boat Donut", 90, "desserts", "veg", "Crispy boat-shaped pastry soaked in wildflower honey and cinnamon.", "photo-1551024506-0bccd828d307", False, False),
    ("Choco Lava Cake", 90, "desserts", "veg", "Warm chocolate sponge cake with an irresistible molten Belgian chocolate center.", "photo-1606313564200-e75d5e30476c", False, True),
    ("Rum Ball", 90, "desserts", "veg", "Rich dark chocolate cake truffle infused with rum essence, rolled in chocolate vermicelli.", "photo-1606313564200-e75d5e30476c", False, False),
    ("Fudge Walnut Brownie", 90, "desserts", "veg", "Dense chewy dark chocolate brownie studded with roasted California walnuts.", "photo-1606313564200-e75d5e30476c", False, True),
    ("Choco Cupcake", 90, "desserts", "veg", "Moist chocolate cupcake crowned with rich chocolate buttercream frosting.", "photo-1587668178277-295251f900ce", False, False),
    ("Red Velvet Cupcake", 90, "desserts", "veg", "Crimson cocoa cupcake topped with velvety vanilla cream cheese swirl.", "photo-1587668178277-295251f900ce", False, False),
    ("French Chocolate Eclair", 99, "desserts", "veg", "Crisp choux pastry shell filled with vanilla pastry cream and dark chocolate fondant.", "photo-1587668178277-295251f900ce", False, False),
    ("Assorted Macarons (2 Pcs)", 99, "desserts", "veg", "Delicate almond meringue shells filled with chocolate ganache and berry compote.", "photo-1569864358642-9d1684040f43", False, False),
    ("Fresh Fruit Tart", 159, "desserts", "veg", "Buttery sweet shortcrust tart filled with vanilla bean custard and glazed fruits.", "photo-1569864358642-9d1684040f43", False, False),
    ("Apricot Delight Jar", 159, "desserts", "veg", "Layers of soaked Turkish dried apricots, vanilla sponge and rich almond cream.", "photo-1565958011703-44f9829ba187", False, True),
    ("Red Velvet Jar", 159, "desserts", "veg", "Layers of moist red velvet cake crumbs and Philadelphia cream cheese frosting in a jar.", "photo-1565958011703-44f9829ba187", False, False),
    ("Chocolate Overload Jar", 159, "desserts", "veg", "Decadent dessert jar with chocolate mousse, brownie chunks and hazelnut spread.", "photo-1565958011703-44f9829ba187", False, True),
    ("Gulab Jamun Jar", 159, "desserts", "veg", "Warm melt-in-mouth gulab jamuns layered with saffron rabri and pistachio flakes.", "photo-1565958011703-44f9829ba187", False, False),
    ("Rasmalai Jar", 159, "desserts", "veg", "Spongy cottage cheese patties steeped in cardamom saffron milk with pistachio in a jar.", "photo-1565958011703-44f9829ba187", False, True),
    ("Coffee Tiramisu Jar", 199, "desserts", "veg", "Espresso soaked savoiardi biscuits layered with light mascarpone cream and cocoa dust.", "photo-1571877227200-a0d98ea607e9", False, True),
    ("Tres Leches Cake", 199, "desserts", "veg", "Ultra-moist Mexican sponge cake soaked in three decadent milks, topped with fresh cream.", "photo-1571877227200-a0d98ea607e9", False, True),

    # Party Catering & Biryani
    ("Cake Roven Special Dum Biryani", 299, "biryani", "non-veg", "Fragrant slow-cooked kacchi dum biryani layered with marinated chicken, saffron and caramelized onions.", "photo-1563379091339-03b21ab4a4f8", True, True),
    ("Party Catering Special (Min 30 Pax)", 699, "biryani", "non-veg", "Comprehensive event & party catering menu featuring starters, biryani, sides and artisan desserts.", "photo-1563379091339-03b21ab4a4f8", False, True)
]

# Pizza items with S / M / L size customisation
pizzas_data = [
    # (Name, S, M, L, dietary, description, isSpicy, isBestseller)
    ("Simple Veg Pizza", 249, 299, 379, "veg", "Tomato sauce, mozzarella, crunchy onions, green capsicum and sliced jalapenos.", False, False),
    ("Veg Supreme Pizza", 249, 299, 379, "veg", "Loaded with golden sweet corn, onions, green capsicum, black olives and mozzarella.", False, False),
    ("Spinach Garlic Pizza", 249, 299, 349, "veg", "Fresh spinach leaves, roasted garlic chips, black olives and creamy mozzarella.", False, False),
    ("Butter Mushroom Pizza", 259, 309, 419, "veg", "Sautéed button mushrooms in garlic herb butter, diced onions and bell peppers.", False, False),
    ("Margherita Pizza", 269, 319, 399, "veg", "Authentic Italian classic with rich san marzano sauce, pure mozzarella and fresh basil leaves.", False, True),
    ("Corn & Onion Pizza", 269, 319, 399, "veg", "Sweet golden corn and sliced red onions on a stone-baked sourdough crust.", False, False),
    ("Tandoori Paneer Pizza", 299, 349, 439, "veg", "Smoky tandoori marinated paneer cubes, crunchy capsicum, onions and chaat masala sprinkle.", True, True),
    ("BBQ Paneer Pizza", 299, 349, 439, "veg", "Hickory barbecue paneer cubes, red onions, chilli flakes and double mozzarella.", True, False),
    ("Veg Exotica Pizza", 349, 349, 439, "veg", "Exotic medley of malai paneer, button mushrooms, baby corn and red paprika.", True, False),
    ("Cake Roven Special Veg Pizza", 369, 419, 539, "veg", "The ultimate feast - fried veggies, jalapenos, red paprika, baby corn, mushrooms and paneer.", False, True),

    # Non-Veg Pizzas
    ("Simply Chicken Pizza", 309, 359, 479, "non-veg", "Spiced tender chicken chunks, diced onions and crunchy green capsicum on rich marinara.", False, False),
    ("BBQ Chicken Pizza", 329, 379, 499, "non-veg", "Smoky barbecue chicken, red onions, chilli flakes and decadent mozzarella cheese.", True, True),
    ("Chilli Chicken Pizza", 329, 379, 499, "non-veg", "Fusion sourdough pizza topped with spicy chilli chicken chunks, onions and capsicum.", True, False),
    ("Chicken Tikka Pizza", 359, 409, 529, "non-veg", "Tandoori roasted chicken tikka, bell peppers, onions and aromatic Indian herbs.", False, True),
    ("Mexican Chicken Pizza", 359, 409, 549, "non-veg", "Fiery Mexican seasoned chicken, red paprika, bell peppers and melted cheddar.", True, False),
    ("Chicken Pepperoni Pizza", 359, 409, 549, "non-veg", "Smoked cured chicken pepperoni slices, black olives, fresh basil and pure mozzarella.", False, True),
    ("Crispy Chicken Pizza", 359, 409, 549, "non-veg", "Golden crunchy fried chicken nuggets, red onions and jalapeños on cheesy crust.", False, False),
    ("Spinach Chicken Pizza", 359, 409, 549, "non-veg", "Garlic wilted spinach, marinated chicken breast and black olives with herb drizzle.", False, False),
    ("Cake Roven Special Chicken Pizza", 399, 449, 579, "non-veg", "Chef's masterpiece - chilli chicken, spicy chicken, onions, capsicum, olives, jalapenos and red paprika.", True, True)
]

print(f"Total standard items: {len(items_data)}, total pizzas: {len(pizzas_data)}")

# Let's write the complete TypeScript file
lines = []
lines.append('import { Category, MenuItem } from "@/types/cafe";')
lines.append('')
lines.append('const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;')
lines.append('')
lines.append('export const CATEGORIES: Category[] = [')
lines.append('  { id: "soups", name: "Soups", icon: "🍲", description: "Warm comforting bowls, freshly brewed", itemCount: 9 },')
lines.append('  { id: "eggitarians", name: "Eggitarians", icon: "🍳", description: "Crispy & spicy protein bites", itemCount: 5 },')
lines.append('  { id: "veg-starters", name: "Veg Starters & Snacks", icon: "🥦", description: "Crisp corn, paneer 65 & loaded fries", itemCount: 22 },')
lines.append('  { id: "nonveg-starters", name: "Non-Veg Starters", icon: "🍗", description: "Chicken 65, dragon chicken & lollipops", itemCount: 19 },')
lines.append('  { id: "seafood", name: "Seafood Starters", icon: "🦐", description: "Crispy Apollo fish & loose prawns", itemCount: 7 },')
lines.append('  { id: "sandwiches", name: "Sandwiches & Garlic Bread", icon: "🥪", description: "Grilled paninis & stuffed garlic breads", itemCount: 18 },')
lines.append('  { id: "burgers", name: "Burgers", icon: "🍔", description: "Soft toasted buns, fresh patties & cheese", itemCount: 15 },')
lines.append('  { id: "fried-chicken", name: "Crispy Fried Chicken", icon: "🍗", description: "Golden crunchy chicken & boneless strips", itemCount: 7 },')
lines.append('  { id: "pasta", name: "Pasta", icon: "🍝", description: "Alfredo red sauce penne & white cheese macaroni", itemCount: 6 },')
lines.append('  { id: "wraps", name: "Wraps & Rolls", icon: "🌯", description: "Warm grilled tortillas with fillings", itemCount: 10 },')
lines.append('  { id: "maggi", name: "Maggi Specials", icon: "🍜", description: "Desi street-style spiced Maggi bowls", itemCount: 8 },')
lines.append('  { id: "pizza", name: "Sourdough Pizzas", icon: "🍕", description: "Stone-deck oven baked with S / M / L sizes", itemCount: 19 },')
lines.append('  { id: "noodles", name: "Indo-Chinese Noodles", icon: "🥢", description: "Wok-tossed noodles with house schezwan", itemCount: 16 },')
lines.append('  { id: "fried-rice", name: "Wok Fried Rice", icon: "🍚", description: "Aromatic basmati fried rice & rice bowls", itemCount: 21 },')
lines.append('  { id: "shakes", name: "Thick Shakes & Mojitos", icon: "🥤", description: "Ferrero, Oreo & fresh mint coolers", itemCount: 22 },')
lines.append('  { id: "beverages", name: "Coolers & Red Bull Refresher", icon: "🍹", description: "Chilled mocktails & energy sparklers", itemCount: 10 },')
lines.append('  { id: "desserts", name: "Bakehouse Desserts & Jars", icon: "🍰", description: "Tiramisu, Tres Leches, brownies & cupcakes", itemCount: 17 },')
lines.append('  { id: "biryani", name: "Party Catering & Biryani", icon: "🥘", description: "Authentic Dum Biryani for parties & events", itemCount: 2 },')
lines.append('];')
lines.append('')
lines.append('export const MENU_ITEMS: MenuItem[] = [')

idx = 1
for name, price, cat, dietary, desc, photo, isSpicy, isBest in items_data:
    slug = name.lower().replace(" ", "-").replace("(", "").replace(")", "").replace("&", "and")
    item_str = f"""  {{
    id: "cr-{idx}",
    name: {json.dumps(name)},
    slug: {json.dumps(slug)},
    description: {json.dumps(desc)},
    price: {price},
    originalPrice: {price + 40 if isBest else "undefined"},
    categoryId: "{cat}",
    dietary: "{dietary}",
    image: img("{photo}"),
    rating: {4.7 if isBest else 4.5},
    reviewCount: {120 + idx * 3},
    prepTimeMinutes: {15 if "burgers" in cat or "sandwiches" in cat else 20},
    isBestseller: {str(isBest).lower()},
    isRecommended: {str(isBest or idx % 3 == 0).lower()},
    isSpicy: {str(isSpicy).lower()},
    isAvailable: true,
  }},"""
    lines.append(item_str)
    idx += 1

# Now add Pizzas with Size customization groups
for name, price_s, price_m, price_l, dietary, desc, isSpicy, isBest in pizzas_data:
    slug = name.lower().replace(" ", "-").replace("(", "").replace(")", "").replace("&", "and")
    item_str = f"""  {{
    id: "cr-{idx}",
    name: {json.dumps(name)},
    slug: {json.dumps(slug)},
    description: {json.dumps(desc)},
    price: {price_s},
    originalPrice: {price_s + 50 if isBest else "undefined"},
    categoryId: "pizza",
    dietary: "{dietary}",
    image: img("photo-1513104890138-7c749659a591"),
    rating: {4.9 if isBest else 4.7},
    reviewCount: {180 + idx * 4},
    prepTimeMinutes: 25,
    isBestseller: {str(isBest).lower()},
    isRecommended: {str(isBest).lower()},
    isSpicy: {str(isSpicy).lower()},
    isAvailable: true,
    customizationGroups: [
      {{
        id: "pizza_size",
        name: "Choose Crust Size",
        required: true,
        options: [
          {{ id: "size_s", name: "Regular Small (7 inch)", price: 0 }},
          {{ id: "size_m", name: "Medium (9 inch)", price: {price_m - price_s} }},
          {{ id: "size_l", name: "Large (12 inch)", price: {price_l - price_s} }},
        ],
      }},
      {{
        id: "extra_toppings",
        name: "Extra Toppings & Dips",
        required: false,
        options: [
          {{ id: "extra_cheese", name: "Extra Mozzarella Cheese Burst", price: 60 }},
          {{ id: "jalapeno_dip", name: "Creamy Jalapeno Dip (50g)", price: 35 }},
          {{ id: "cheese_dip", name: "Cheesy Garlic Dip (50g)", price: 35 }},
        ],
      }},
    ],
  }},"""
    lines.append(item_str)
    idx += 1

lines.append('];')
lines.append('')
lines.append('''export const POPULAR_COMBOS = [
  {
    id: "combo-1",
    name: "Cake Roven Sourdough Pizza + Cooler Combo",
    tag: "🔥 Bestseller Deal",
    itemsText: "Any Medium 9-inch Pizza + 1 Chilled Blue Ocean / Virgin Mojito",
    price: 399,
    originalPrice: 488,
    savings: 89,
    image: img("photo-1513104890138-7c749659a591"),
  },
  {
    id: "combo-2",
    name: "Crunchy Burger & Peri Peri Fries Combo",
    tag: "⭐ Most Loved",
    itemsText: "Fried Chicken / Veg Cheese Burger + Peri Peri Fries + Soft Beverage",
    price: 299,
    originalPrice: 388,
    savings: 89,
    image: img("photo-1568901346375-23c9450c58cd"),
  },
  {
    id: "combo-3",
    name: "Bakehouse Sweet Tooth Box",
    tag: "🍰 Dessert Delight",
    itemsText: "Choco Lava Cake + Coffee Tiramisu Jar + Melty Chocolate Shake",
    price: 399,
    originalPrice: 488,
    savings: 89,
    image: img("photo-1606313564200-e75d5e30476c"),
  },
  {
    id: "combo-4",
    name: "Party Starters Platter (Non-Veg)",
    tag: "🍗 Weekend Special",
    itemsText: "Chicken 65 + Crispy Fried Chicken (2 Pcs) + Chicken Tikka Sandwich",
    price: 549,
    originalPrice: 687,
    savings: 138,
    image: img("photo-1626082927389-6cd097cdc6ec"),
  },
];
''')

with open("C:/CakeRoven/src/data/cake-roven-menu.ts", "w", encoding="utf-8") as f:
    f.write("\n".join(lines))

print("Successfully written cake-roven-menu.ts with", idx - 1, "items.")
