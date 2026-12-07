// HoReCa sourcing catalogue (from the Foodadda HORECA category list).
// Items are "|"-separated to keep the file compact; use parseItems() to read them.

export interface CatalogueCategory {
  name: string;
  /** Plain item list, or named sub-groups of items. */
  items?: string;
  sub?: Record<string, string>;
  units?: string;
}

export interface CatalogueGroup {
  id: string;
  label: string;
  categories: CatalogueCategory[];
}

export const parseItems = (s: string) => s.split("|").map((x) => x.trim()).filter(Boolean);

export const categoryItems = (c: CatalogueCategory): string[] =>
  c.items ? parseItems(c.items) : Object.values(c.sub ?? {}).flatMap(parseItems);

export const HORECA_CATALOGUE: CatalogueGroup[] = [
  {
    id: "fresh",
    label: "Fresh Produce & Proteins",
    categories: [
      { name: "Fresh Fruits", sub: {
        "Regular Indian fruits": "Apple|Banana|Papaya|Mango|Orange|Sweet lime (Mosambi)|Grapes|Guava|Pineapple|Watermelon|Muskmelon|Pomegranate|Pear|Plum|Peach|Litchi|Chikoo (Sapota)|Custard apple|Jamun|Ber|Amla|Bael",
        "Citrus fruits": "Lemon|Lime|Mandarin|Kinnow|Grapefruit|Pomelo",
        "Exotic & imported": "Avocado|Kiwi|Dragon fruit|Blueberries|Strawberries|Raspberries|Blackberries|Cranberries|Cherries|Passion fruit|Persimmon|Fig|Dates|Prunes|Nectarine|Apricot|Rambutan|Longan|Mangosteen|Durian",
        "Frozen fruit products": "Frozen mango pulp|Frozen berries|Frozen strawberries|Frozen blueberries|Frozen raspberries|Frozen avocado|Frozen pineapple|Frozen fruit mixes",
      } },
      { name: "Fresh Vegetables", units: "Kg / Crate / Bunch", sub: {
        "Root vegetables": "Potato|Baby potato|Sweet potato|Carrot|Baby carrot|Beetroot|Radish|Turnip|Yam|Taro",
        "Leafy vegetables": "Spinach|Fenugreek|Amaranth|Lettuce|Iceberg|Romaine|Kale|Rocket",
        "Gourds": "Bottle gourd|Bitter gourd|Ridge gourd|Snake gourd|Ash gourd|Pumpkin|Zucchini",
        "Other vegetables": "Tomato|Cherry tomato|Onion|Spring onion|Capsicum|Bell pepper|Brinjal|Okra|Green peas|French beans|Sweet corn|Baby corn",
        "Exotic vegetables": "Asparagus|Artichoke|Leek|Celery|Fennel bulb|Heirloom tomatoes|Red/yellow zucchini|Purple cabbage|Broccoli|Brussels sprouts|Sugar snap peas|Snow peas|Edamame|Mushroom",
      } },
      { name: "Herbs & Microgreens", units: "Bunch / Pack / Kg", sub: {
        "Indian herbs": "Coriander|Mint|Curry leaves|Fenugreek leaves",
        "International herbs": "Basil|Thai basil|Parsley|Rosemary|Thyme|Dill|Sage|Chives|Oregano",
        "Microgreens": "Radish microgreens|Mustard microgreens|Pea shoots|Sunflower shoots|Basil microgreens|Beet microgreens",
        "Dried herbs": "Dried oregano|Dried basil|Dried thyme|Marjoram|Tarragon|Mixed Italian herbs|Herbs de Provence",
      } },
      { name: "Salad Ingredients", items: "Lettuce|Iceberg|Romaine|Lollo Rosso|Lollo Bionda|Rocket|Kale|Baby spinach|Cherry tomatoes|Olives|Croutons|Parmesan|Sprouts|Seeds" },
      { name: "Eggs", items: "White eggs|Brown eggs|Free-range eggs|Quail eggs|Duck eggs|Liquid egg|Egg white|Egg yolk|Egg powder" },
      { name: "Poultry", sub: {
        "Chicken": "Whole chicken|Curry-cut chicken|Boneless chicken|Chicken breast|Chicken thighs|Drumsticks|Wings|Chicken mince|Chicken liver|Chicken gizzard",
        "Specialty poultry": "Turkey|Duck|Quail",
      } },
      { name: "Meat", items: "Goat meat|Mutton|Lamb|Buffalo meat|Beef (where legally permitted)|Veal|Minced meat|Meat cubes|Chops|Ribs|Shoulder|Leg|Loin|Tenderloin|Shank" },
      { name: "Seafood", sub: {
        "Fish": "Pomfret|Surmai|Rawas|Rohu|Katla|Basa|Tilapia|Salmon|Tuna|Sardines|Mackerel|Cod",
        "Shellfish": "Prawns|Shrimp|Crab|Lobster|Mussels|Clams|Oysters|Squid|Octopus",
      } },
    ],
  },
  {
    id: "staples",
    label: "Staples, Spices & Pantry",
    categories: [
      { name: "Rice & Rice Products", sub: {
        "Basmati": "Traditional basmati|1121 basmati|1509 basmati|Pusa basmati|Golden Sella|Steam basmati",
        "Indian rice": "Sona Masoori|Kolam|Gobindobhog|Jeera Samba|Ponni rice|Matta rice",
        "Specialty rice": "Brown rice|Red rice|Black rice|Sticky rice|Sushi rice",
        "Rice products": "Poha|Murmura|Rice flour|Rice flakes",
      } },
      { name: "Wheat, Flour & Baking Flours", sub: {
        "Wheat flours": "Whole wheat atta|Maida|Bread flour|Cake flour|Pizza flour|Multigrain flour|Semolina|Rava|Suji|Durum wheat flour",
        "Specialty flours": "Almond flour|Coconut flour|Oat flour|Buckwheat flour|Chickpea flour|Rice flour|Besan",
      } },
      { name: "Pulses, Beans & Lentils", sub: {
        "Dals": "Toor dal|Moong dal|Masoor dal|Chana dal|Urad dal",
        "Whole pulses": "Kabuli chana|Desi chana|Rajma|Black-eyed beans|Whole moong|Whole urad|Horse gram|Moth beans|Soybeans",
        "Specialty beans": "Kidney beans|Pinto beans|Black beans|White beans|Chickpeas",
      } },
      { name: "Millets & Ancient Grains", items: "Ragi|Bajra|Jowar|Foxtail millet|Little millet|Barnyard millet|Kodo millet|Proso millet|Browntop millet|Amaranth|Quinoa|Buckwheat|Barley|Oats" },
      { name: "Whole Spices", items: "Cumin|Coriander|Black pepper|White pepper|Green cardamom|Black cardamom|Cloves|Cinnamon|Cassia|Star anise|Bay leaves|Fennel|Mustard seeds|Fenugreek|Nigella|Ajwain|Mace|Nutmeg|Dry red chillies|Kashmiri chilli|Szechuan pepper|Long pepper|Stone flower" },
      { name: "Ground Spices", items: "Turmeric powder|Chilli powder|Kashmiri chilli powder|Coriander powder|Cumin powder|Black pepper powder|White pepper powder|Ginger powder|Garlic powder|Onion powder|Cinnamon powder|Cardamom powder|Clove powder|Nutmeg powder|Mustard powder" },
      { name: "Spice Blends & Seasonings", sub: {
        "Indian": "Garam masala|Chaat masala|Kitchen King masala|Curry powder|Biryani masala|Chicken masala|Meat masala|Fish masala|Tandoori masala|Butter chicken masala|Pav bhaji masala|Chole masala|Rajma masala|Sambhar masala|Rasam powder|Goda masala|Kolhapuri masala|Chettinad masala|Malvani masala|Panch phoron|Dal masala|Paneer masala",
        "International": "Italian seasoning|Cajun seasoning|Taco seasoning|Peri-peri seasoning|BBQ seasoning|Steak seasoning|Lemon pepper seasoning",
      } },
      { name: "Salt & Seasoning Bases", items: "Refined salt|Rock salt|Himalayan pink salt|Black salt|Sea salt|Garlic salt|Onion salt|MSG|Mushroom seasoning|Vegetable seasoning" },
      { name: "Edible Oils & Fats", sub: {
        "Cooking oils": "Sunflower oil|Groundnut oil|Mustard oil|Soybean oil|Rice bran oil|Palm oil|Coconut oil|Sesame oil|Canola oil",
        "Premium oils": "Extra virgin olive oil|Virgin olive oil|Virgin coconut oil|Avocado oil|Walnut oil|Truffle oil|Flaxseed oil",
        "Fats": "Butter|Ghee|Margarine|Shortening|Vanaspati",
      } },
      { name: "Sugars & Sweeteners", items: "White sugar|Brown sugar|Icing sugar|Castor sugar|Jaggery|Liquid jaggery|Palm sugar|Coconut sugar|Honey|Maple syrup|Glucose syrup|Corn syrup|Molasses|Stevia" },
      { name: "Nuts & Dry Fruits", sub: {
        "Nuts": "Almonds|Cashews|Walnuts|Pistachios|Hazelnuts|Macadamia|Pecans|Brazil nuts",
        "Dry fruits": "Raisins|Black raisins|Dates|Figs|Apricots|Prunes|Cranberries",
      } },
      { name: "Seeds", items: "Pumpkin seeds|Sunflower seeds|Sesame seeds|Flax seeds|Chia seeds|Basil seeds|Watermelon seeds|Melon seeds|Poppy seeds" },
      { name: "Vinegars", items: "White vinegar|Apple cider vinegar|Rice vinegar|Malt vinegar|Balsamic vinegar|Red wine vinegar|White wine vinegar" },
      { name: "Pastes & Purees", items: "Ginger paste|Garlic paste|Ginger-garlic paste|Green chilli paste|Tomato puree|Tomato paste|Onion paste|Cashew paste|Tamarind paste|Coconut paste|Curry paste" },
      { name: "Soups, Stocks & Bases", items: "Vegetable stock|Chicken stock|Fish stock|Meat stock|Stock cubes|Stock powder|Bouillon|Soup premixes|Gravy bases|Curry bases|Seasoning powders" },
      { name: "Indian Restaurant Specialties", items: "Kasuri methi|Makhana|Khoya|Saffron|Rose water|Kewra water|Edible silver leaf|Gram flour|Roasted chana|Poppy seeds|Melon seeds|Stone flower" },
    ],
  },
  {
    id: "dairy-bakery",
    label: "Dairy, Bakery & Desserts",
    categories: [
      { name: "Dairy Products", items: "Full cream milk|Toned milk|Skimmed milk|Cream|Fresh cream|Cooking cream|Whipping cream|Butter|Ghee|Paneer|Curd|Yogurt|Greek yogurt|Buttermilk|Condensed milk|Milk powder|Skimmed milk powder" },
      { name: "Cheese", sub: {
        "Pizza & QSR": "Pizza mozzarella|Mozzarella blocks|Shredded mozzarella|Processed cheese",
        "Premium cheese": "Cheddar|Parmesan|Gouda|Emmental|Feta|Brie|Camembert|Blue cheese|Ricotta|Mascarpone|Cream cheese|Cottage cheese|Burrata",
      } },
      { name: "Bakery Ingredients", items: "Bread flour|Cake flour|Yeast|Baking powder|Baking soda|Bread improver|Dough conditioner|Gluten|Cake gel|Emulsifiers|Stabilizers" },
      { name: "Chocolate & Confectionery", items: "Dark chocolate|Milk chocolate|White chocolate|Couverture chocolate|Compound chocolate|Chocolate chips|Cocoa powder|Cocoa butter|Chocolate decorations|Vanilla|Vanilla extract" },
      { name: "Bakery Decorations", items: "Fondant|Marzipan|Sprinkles|Edible glitter|Chocolate decorations|Sugar flowers|Edible pearls|Cake toppers" },
      { name: "Ice Cream & Dessert Ingredients", items: "Ice cream|Ice cream premix|Custard powder|Jelly|Gelatin|Agar agar|Milk solids|Stabilizer|Emulsifier|Fruit pulp|Chocolate|Nuts|Flavours|Toppings" },
      { name: "Food Additives", sub: {
        "Acidity regulators": "Citric acid|Acetic acid|Lactic acid|Ascorbic acid|Sodium bicarbonate",
        "Stabilizers": "Xanthan gum|Guar gum|Carrageenan|CMC|Lecithin",
        "Gelling agents": "Gelatin|Agar agar|Pectin",
      } },
      { name: "Food Flavours & Colours", sub: {
        "Flavours": "Vanilla|Chocolate|Strawberry|Mango|Butterscotch|Coffee",
        "Colours": "Natural colours|Synthetic colours|Plant-based colours",
      } },
      { name: "Health & Wellness Ingredients", sub: {
        "Gluten-free": "Rice flour|Almond flour|Millet flour|Buckwheat flour",
        "Vegan": "Plant milk|Tofu|Soy products|Vegan cheese",
        "High protein": "Protein powders|Soy protein|Pea protein",
        "Organic": "Organic grains|Organic spices|Organic vegetables",
      } },
    ],
  },
  {
    id: "qsr-world",
    label: "Frozen, QSR & World Cuisine",
    categories: [
      { name: "Frozen Foods", sub: {
        "Frozen vegetables": "Green peas|Sweet corn|Mixed vegetables|Broccoli|Spinach",
        "Potato products": "French fries|Potato wedges|Hash browns",
        "Frozen snacks": "Samosas|Spring rolls|Momos|Dim sum|Cutlets",
        "Frozen proteins & breads": "Frozen seafood|Frozen chicken|Frozen meat|Frozen parathas|Frozen naan",
      } },
      { name: "Ready-to-Cook Products", items: "Frozen parathas|Chapatis|Naan|Pizza bases|Burger buns|Tortillas|Wraps|Puff pastry|Samosa sheets|Spring roll sheets|Wonton wrappers" },
      { name: "QSR Products", sub: {
        "Burgers": "Veg patties|Chicken patties|Burger buns|Cheese slices",
        "Chicken products": "Nuggets|Popcorn chicken|Chicken strips|Chicken wings|Sausages|Hot dogs",
        "Snacks": "Onion rings|Mozzarella sticks|Cheese balls|French fries",
      } },
      { name: "Sauces & Condiments", sub: {
        "Indian": "Tomato ketchup|Schezwan sauce",
        "Basic": "Mayonnaise|Mustard sauce",
        "International": "BBQ sauce|Hot sauce|Worcestershire sauce|Soy sauce|Oyster sauce|Hoisin sauce|Teriyaki sauce|Sweet chilli sauce|Sriracha",
        "Condiments": "Relish|Olives|Capers|Gherkins|Jalapeños|Sundried tomatoes",
      } },
      { name: "Dips & Spreads", items: "Hummus|Garlic dip|Cheese dip|Salsa|Guacamole|Tzatziki|Peanut sauce|Tahini" },
      { name: "Indian Chutneys & Pickles", sub: {
        "Chutneys": "Mint chutney|Tamarind chutney|Green chutney|Coconut chutney",
        "Pickles": "Mango pickle|Lemon pickle|Mixed pickle|Garlic pickle|Chilli pickle",
      } },
      { name: "Salad Dressings", items: "Caesar dressing|Thousand Island|Ranch dressing|Italian dressing|Balsamic dressing|Honey mustard|Vinaigrette" },
      { name: "Pasta & Italian Ingredients", sub: {
        "Pasta": "Spaghetti|Penne|Fusilli|Macaroni|Linguine|Lasagna|Ravioli",
        "Italian ingredients": "Arborio rice|Polenta|Parmesan|Olive oil|Basil|Capers|Olives|Sundried tomatoes|Balsamic vinegar",
      } },
      { name: "Noodles & Asian Ingredients", sub: {
        "Noodles": "Hakka noodles|Rice noodles|Ramen|Udon|Soba|Glass noodles",
        "Asian ingredients": "Dark soy sauce|Light soy sauce|Tofu|Miso|Nori|Wasabi|Mirin|Kimchi|Gochujang|Sriracha|Coconut milk",
      } },
      { name: "Japanese Ingredients", items: "Sushi rice|Nori sheets|Wasabi|Soy sauce|Rice vinegar|Mirin|Miso|Panko breadcrumbs|Pickled ginger" },
      { name: "Thai Ingredients", items: "Coconut milk|Coconut cream|Lemongrass|Galangal|Kaffir lime leaves|Thai basil|Thai red curry paste|Thai green curry paste|Yellow curry paste|Laksa paste|Fish sauce" },
      { name: "Middle Eastern Ingredients", items: "Tahini|Hummus|Chickpeas|Pita bread|Za'atar|Sumac|Labneh|Feta|Dates|Pomegranate molasses" },
      { name: "Mexican Ingredients", items: "Tortillas|Taco shells|Salsa|Jalapeños|Refried beans|Nachos|Guacamole|Taco seasoning" },
      { name: "Beverage Ingredients", sub: {
        "Coffee": "Coffee beans|Espresso beans|Ground coffee|Instant coffee",
        "Tea": "Black tea|Green tea|Herbal tea|Masala tea|Specialty tea",
        "Other": "Drinking chocolate|Cocoa powder|Milkshake premixes|Smoothie mixes",
      } },
      { name: "Beverage Concentrates & Syrups", items: "Fruit concentrates|Fruit syrups|Coffee syrups|Chocolate syrup|Vanilla syrup|Caramel syrup|Strawberry syrup|Mojito syrup|Cocktail mixers" },
      { name: "Water & Ice", items: "Packaged drinking water|Mineral water|Sparkling water|Soda water|Drinking water jars|Cube ice|Crushed ice|Block ice" },
      { name: "Garnishing & Plating", items: "Microgreens|Edible flowers|Fresh herbs|Sprouts|Sesame seeds|Pumpkin seeds|Chia seeds|Parmesan flakes|Chocolate decorations|Fruit garnishes" },
    ],
  },
  {
    id: "packaging",
    label: "Packaging & Consumables",
    categories: [
      { name: "Food Packaging", sub: {
        "Primary packaging": "Food containers|PET containers|PP containers|Glass jars|Bottles",
        "Takeaway packaging": "Burger boxes|Pizza boxes|Meal boxes|Meal trays|Paper bags|Takeaway containers",
        "Sustainable packaging": "Bagasse containers|Areca leaf plates|Wooden cutlery|Paper straws|Compostable containers",
      } },
      { name: "Disposable Food Service Products", items: "Paper plates|Paper cups|Plastic cups|Bagasse plates|Bowls|Food trays|Wooden cutlery|Disposable spoons|Forks|Knives|Straws|Napkins" },
      { name: "Kitchen Consumables", items: "Aluminium foil|Cling film|Butter paper|Baking paper|Food-grade bags|Vacuum bags|Zip-lock bags|Gloves|Labels|FIFO labels|FEFO labels|Temperature labels" },
      { name: "Tissue & Paper Products", items: "Facial tissues|Toilet rolls|Kitchen towels|Paper napkins|Dispenser napkins|Hand towels" },
      { name: "Kitchen Cleaning & Hygiene", items: "Dishwashing liquid|Dishwasher chemicals|Degreasers|Oven cleaner|Grill cleaner|Sanitizers|Vegetable wash|Floor cleaner|Hand wash|Surface disinfectants|Garbage bags|Cleaning brushes|Scrubbers|Mops" },
      { name: "Food Safety Supplies", sub: {
        "Personal hygiene": "Disposable gloves|Hair nets|Beard nets|Aprons|Face masks",
        "Food safety": "Food-grade sanitizer|Food thermometers|Probe thermometer|pH meters|Chlorine test strips|Colour-coded chopping boards",
      } },
      { name: "Food Storage", items: "GN containers|GN pans|Food-grade containers|Airtight containers|Ingredient bins|Storage bins|Storage racks|Dunnage racks|Vacuum pouches" },
      { name: "Delivery & Cloud Kitchen Supplies", items: "Tamper-proof containers|Thermal delivery bags|Delivery bags|Pizza delivery bags|Food seals|Food labels|Stickers|Sealing tapes|Portion containers" },
    ],
  },
  {
    id: "equipment",
    label: "Kitchen Equipment",
    categories: [
      { name: "Kitchen Smallwares", sub: {
        "Tools": "Chef knives|Paring knives|Bread knives|Cleavers|Knife sharpeners|Peelers|Graters|Whisks|Spatulas|Ladles|Tongs",
        "Measuring & prep": "Cutting boards|Mandoline slicers|Measuring cups|Measuring spoons|Kitchen scales|Digital weighing scales|Food thermometers",
      } },
      { name: "Cookware", items: "Kadai|Frying pans|Sauce pans|Stock pots|Woks|Tawa|Griddle pan|Pressure cookers|Baking trays" },
      { name: "Commercial Kitchen Equipment", sub: {
        "Cooking": "Cooking ranges|Fryers|Griddles|Steamers",
        "Tandoors": "Clay tandoor|Stainless steel tandoor|Electric tandoor",
        "Ovens": "Pizza oven|Deck oven|Conveyor pizza oven|Wood-fired pizza oven|Combi oven|Steam oven|Microwave oven|Convection oven",
      } },
      { name: "Food Preparation Machines", sub: {
        "Vegetable preparation": "Vegetable cutting machine|Vegetable slicer|Vegetable dicer|Vegetable chopper|Potato peeler|Potato chip cutter|French fry cutter|Salad spinner",
        "Meat preparation": "Meat slicer|Meat mincer|Meat grinder|Bone cutting machine|Meat tenderizer|Sausage filling machine",
        "General processing": "Food processor|Commercial mixer|Planetary mixer|Spiral mixer|Dough kneader|Dough sheeter|Pulverizer|Wet grinder|Masala grinder|Blender|Hand blender",
      } },
      { name: "Refrigeration Equipment", sub: {
        "Refrigeration": "Commercial refrigerator|Upright refrigerator|Under-counter refrigerator|Reach-in refrigerator|Walk-in chiller|Blast chiller",
        "Freezing": "Deep freezer|Chest freezer|Upright freezer|Walk-in freezer|Blast freezer",
        "Display refrigeration": "Cake display counter|Pastry display counter|Refrigerated display counter|Salad display counter|Cold beverage display refrigerator",
      } },
      { name: "Food Holding & Serving Equipment", items: "Bain Marie|Hot food display counter|Soup kettle|Food warmer|Heated display cabinet|Chafing dish|Induction buffet counter|Hot plate|Heat lamp|Plate warmer" },
      { name: "Bakery Machinery", items: "Deck oven|Rack oven|Rotary rack oven|Convection oven|Planetary mixer|Spiral dough mixer|Dough divider|Dough sheeter|Bread slicer|Proofer|Retarder proofer|Chocolate tempering machine|Cookie depositor|Cake depositor" },
      { name: "Café & Beverage Equipment", sub: {
        "Coffee equipment": "Single-group espresso machine|Two-group espresso machine|Three-group espresso machine|Coffee grinder|Burr grinder|Filter coffee machine|Cold brew equipment|Coffee brewer",
        "Beverage equipment": "Milkshake machine|Smoothie blender|Juice extractor|Citrus juicer|Ice crusher|Slush machine|Beverage dispenser",
      } },
      { name: "Ice Machines", items: "Cube ice machine|Flake ice machine|Nugget ice machine|Crushed ice machine|Ice storage bin|Ice dispenser" },
      { name: "Dishwashing Equipment", items: "Under-counter dishwasher|Hood-type dishwasher|Conveyor dishwasher|Glass washer|Pot washer|Cutlery washer|Dish drying rack" },
      { name: "Stainless Steel Kitchen Fabrication", sub: {
        "Workstations": "SS work tables|Preparation tables|Cutting tables|Central work tables|Wall-mounted work tables|Kitchen counters",
        "Storage": "SS cupboards|Wall cabinets|Wall shelves|Storage racks|Dunnage racks|Mobile racks|Ingredient storage bins",
        "Washing stations": "Single sink|Double sink|Triple sink|Pot wash sink|Hand wash station|Exhaust hoods",
      } },
    ],
  },
  {
    id: "hotel",
    label: "Front of House & Hotel",
    categories: [
      { name: "Crockery & Tableware", sub: {
        "Plates": "Dinner plates|Quarter plates|Side plates|Dessert plates|Charger plates",
        "Bowls": "Soup bowls|Salad bowls|Dessert bowls|Rice bowls|Curry bowls",
        "Specialty tableware": "Pasta plates|Pizza plates|Sushi plates|Serving platters|Sharing plates|Cups and saucers",
      } },
      { name: "Cutlery", items: "Table knives|Dinner forks|Dessert forks|Soup spoons|Dessert spoons|Tea spoons|Steak knives|Butter knives|Serving spoons" },
      { name: "Glassware", items: "Water glasses|Juice glasses|Coffee glasses|Tea glasses|Beer glasses|Wine glasses|Champagne flutes|Cocktail glasses|Whisky glasses|Shot glasses" },
      { name: "Buffet & Banquet Supplies", items: "Chafing dishes|Buffet counters|Food warmers|Soup kettles|Beverage dispensers|Serving trays|Platters|Bread baskets|Cake stands|Display risers|Banquet tables|Banquet chairs|Chair covers|Tablecloths|Stage supplies" },
      { name: "Restaurant Furniture", sub: {
        "Seating": "Dining chairs|Bar stools|Sofas|Booth seating|Banquet chairs",
        "Tables": "Dining tables|Coffee tables|Bar tables|Outdoor tables|Buffet tables",
      } },
      { name: "Hotel Room Amenities", sub: {
        "Bathroom amenities": "Soap|Shampoo|Conditioner|Body wash|Dental kit|Shaving kit|Comb|Shower cap",
        "Guest room supplies": "Tea|Coffee sachets|Sugar sachets|Water bottles|Slippers|Laundry bags|Notepads|Pens",
      } },
      { name: "Hotel Linen", sub: {
        "Bedroom linen": "Bed sheets|Pillow covers|Duvet covers|Blankets|Comforters|Mattress protectors",
        "Bathroom linen": "Bath towels|Hand towels|Face towels|Bath mats|Bathrobes",
        "Restaurant linen": "Tablecloths|Napkins|Chair covers",
      } },
      { name: "Housekeeping", sub: {
        "Equipment": "Vacuum cleaner|Wet and dry vacuum|Floor scrubber|Floor polisher|Carpet cleaner|Steam cleaner|Cleaning trolleys",
        "Consumables": "Floor cleaner|Toilet cleaner|Glass cleaner|Disinfectant|Air freshener|Garbage bags|Tissue paper|Paper towels",
      } },
      { name: "Staff Uniforms", sub: {
        "Kitchen staff": "Chef coats|Chef trousers|Chef hats|Aprons|Kitchen shoes",
        "Service staff": "Shirts|Trousers|Waistcoats|Bow ties|Waiter uniforms",
        "Housekeeping": "Housekeeping uniforms|Gloves|Safety shoes",
      } },
      { name: "Signage & Printed Material", items: "Menu boards|Menu cards|Table numbers|Reserved signs|Direction signs|Safety signs|Washroom signs|QR stands" },
      { name: "Restaurant Operating Supplies", items: "Order pads|Billing rolls|Pens|Markers|Labels|Reservation books|Guest feedback forms" },
      { name: "POS & Restaurant Technology", items: "POS terminals|Billing software|Billing terminals|Kitchen display systems|QR ordering systems|Digital menu systems|Barcode scanners|Receipt printers" },
    ],
  },
  {
    id: "facility",
    label: "Facility, Safety & Services",
    categories: [
      { name: "Waste Management", items: "Garbage bins|Colour-coded bins|Waste bags|Compost bins|Food waste bins|Recycling bins" },
      { name: "Fire & Safety", sub: {
        "Fire safety": "Fire extinguishers|Fire blankets|Fire suppression systems",
        "Personal safety": "Safety gloves|Safety shoes|Goggles|First-aid kits",
      } },
      { name: "Temperature Monitoring", items: "Digital thermometer|Infrared thermometer|Refrigerator thermometer|Data logger|Temperature monitoring system" },
      { name: "Water Treatment & Filtration", items: "RO systems|Water softeners|UV water purifiers|Water filters|Commercial water dispensers" },
      { name: "Pest Control & Sanitation", items: "Fly catchers|Insect killers|Rodent traps|Pest control stations|Sanitization equipment" },
      { name: "Hotel Laundry Equipment", items: "Washing machines|Commercial washers|Dryers|Flatwork ironers|Steam irons|Laundry carts" },
      { name: "Catering & Banqueting", items: "Catering equipment|Food transport containers|Insulated food carriers|Banquet furniture|Chafing dishes|Serving stations|Catering tents|Mobile kitchens" },
      { name: "Cold Chain & Logistics", items: "Refrigerated transport|Frozen transport|Cold storage|Warehousing|Last-mile delivery|Temperature monitoring" },
      { name: "Institutional & Bulk Catering", items: "Bulk rice|Wheat flour|Pulses|Cooking oils|Sugar|Salt|Spices|Vegetables|Chicken|Eggs|Dairy products|Ready mixes" },
      { name: "Professional Services for HoReCa", items: "Kitchen consultants|Food consultants|Menu consultants|Food technologists|Nutritionists|Interior designers|Kitchen designers|Equipment maintenance|Refrigeration maintenance|Pest control agencies|Food safety consultants|FSSAI consultants|Packaging consultants|Branding agencies|Food photographers|Food videographers|Digital marketing agencies" },
    ],
  },
];

/** HoReCa roles for hiring through Foodadda Jobs. */
export const HORECA_WORKFORCE: Record<string, string> = {
  Kitchen: "Executive Chef|Sous Chef|Chef de Partie|Commis Chef|Demi Chef|Kitchen Helper|Tandoor Chef|Indian Chef|Chinese Chef|Continental Chef|Italian Chef|Bakery Chef|Pastry Chef|Salad Chef|Garde Manger|Butcher|Fish Cutter",
  Restaurant: "Restaurant Manager|Assistant Restaurant Manager|Captain|Steward|Waiter|Host/Hostess|Cashier|Bartender|Busser|Dishwasher",
  Hotel: "F&B Manager|Banquet Manager|Banquet Captain|Room Service Staff|Kitchen Steward|Stewarding Supervisor|Central Kitchen Staff",
  "Cloud & central kitchen": "Central Kitchen Manager|Production Chef|Food Preparation Worker|Portioning Worker|Meal Assembly Worker|Packing Worker|Dispatch Worker|Kitchen Supervisor|Inventory Controller|Food Cost Controller|Delivery Coordinator",
};
