# Food data and local seeding

The launcher loads [base foods](../data/vietnamese_foods.csv) and [meal portions](../data/meal_portions.json) into each teammate’s own PostgreSQL database. Git shares the catalog files. Member profiles, logs and Admin edits remain local.

## What is in the CSV?

| Rows at `cf6bfa0` | Serving basis | What the source field tells you |
| --- | --- | --- |
| 60 curated dishes, products and ingredients | The serving in `portion_desc`, such as one bowl or one carton | Source labels name NIN, USDA, Open Food Facts or a manufacturer. Many labels refer to an organization without a record identifier. |
| 695 USDA-derived foods | 100 g edible portion | Each `nutrition_source` includes a FoodData Central `fdc_id`. The file includes cooked foods and mixed recipes as well as ingredients. |

Together these give **755 different names**. Read calories, protein, carbohydrates, fat and price against the **same row’s serving**. For example, the first phở bò row gives 430 kcal and 45,000 VND for a bowl of about 450 g. The USDA entry for mashed potatoes with whole milk and butter gives 113 kcal per 100 g. Prices are local demo estimates. Record a source, date and portion before using a price as a measured market value.

## From catalog portions to meals

The [portion list](../data/meal_portions.json) enables 21 base dishes and adds 12 bundled portions. Each bundle sums the price, energy, protein, carbohydrate and fat of its named components. Repeated names count twice. For example, the rice and tofu set includes two 150 g bowls of rice, tofu in tomato sauce, greens and a banana. The image depicts a component. These are project estimates, not individually measured recipes.

A fresh database therefore has **767 entries** and **33 eligible meal portions**, including 11 vegetarian choices. The other entries remain searchable under **Foods**. Only whole meals participate in [selection](../apps/api/nutrition/planner.py). A vegetarian bundle requires every component to have the exact vegetarian tag. The USDA importer no longer infers vegetarian or vegan status from a food category. The ambiguous tofu dish with a shrimp paste option is excluded from these labels.

## Load the catalog on your machine

Complete [installation](../README.md#installation), then run `.\START.cmd`. The launcher migrates PostgreSQL and syncs the exercise and food catalogs. For a manual sync while the app is stopped, run `.\.venv\Scripts\python.exe manage.py seed-demo`. This command also prepares the fictional Member fixture. Repeating the import keeps Admin edits, archived entries and renamed source rows.

To inspect the first five active whole meals while the app is running, use PowerShell.

```powershell
$foods = Invoke-RestMethod 'http://127.0.0.1:8013/api/foods?is_meal=true&limit=5'
$foods | Select-Object name, portion_desc, calories, price_vnd | Format-Table
```

The catalog API returns up to 200 items per page. Use `offset=200&limit=200` for the next page. The browser displays 12 at a time.

For automated tests use `.\.venv\Scripts\python.exe manage.py test`. The launcher selects `fitness_test`. The current food test fixture clears the food table on its configured connection. [Known test fixture issue](PROJECT_STATUS.md#open-defects)

## How the data is prepared

| Stage | Input and output | Who needs this? |
| --- | --- | --- |
| Refresh USDA entries | [import_usda_foods.py](../scripts/import_usda_foods.py) joins `food.csv` and `food_nutrient.csv` by `fdc_id`, selects four nutrient IDs (1008, 1003, 1005, 1004), assigns tags/estimated prices and appends new names to the project CSV. The script currently sets the raw input folder in code. | The person refreshing the dataset. Other members can use the committed CSV directly. |
| Review a row | Check its identity, serving, units, preparation, dietary tags, price context and traceable source. In Excel choose **Data → From Text/CSV** and UTF-8 to read Vietnamese names. | Thắng and the assigned data reviewer. |
| Seed PostgreSQL | [seed_foods.py](../apps/api/nutrition/seed_foods.py) identifies a sample by its original name. The first sync adopts matching legacy rows, updates eligibility and removes unreliable dietary tags. Further imports skip linked rows. | Anyone running the application. |

## Source comparison

The following automated comparison used application `a9d2a5f` and public source files retrieved on 19 December 2026. See [Food checks and Exercise checks](GROUP_13_PLAN.xlsx) for the individual records. Yellow fields are for dated human findings.

- [USDA SR Legacy CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip). Join by FDC ID against food.csv and food_nutrient.csv. All 695 USDA rows match the name and nutrient codes 1008, 1003, 1005 and 1004 for energy, protein, carbohydrate and fat. This check does not verify prices or local recipe equivalence.
- All 60 curated rows contain a serving, nonnegative nutrient values and a positive estimated price. Of those, 43 give only the general NIN organization label. Record the precise edition, page or manufacturer record for each. WBS 3.2 specifies 60 dishes. Only 21 base records and 12 derived sets are eligible whole meals. Resolve this distinction before reporting full compliance.
- [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) and [upstream JSON](https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json). Compare each name and the instruction text after the local MET line, normalizing whitespace. All 150 names matched. There were 144 exact step matches, five spelling differences and a stray markup fragment. The estimated MET labels, suitability, goal tags and external videos need separate review.
- The seed flags all 150 exercises as approved. An earlier generator assigned the flag automatically. The present [generator](../scripts/build_exercises_seed.py) defaults to pending and can carry forward earlier values. Twenty-five records share a video URL with another exercise. Verify playback and relevance before using a video in class.

| Entry | Local text | Upstream comparison |
| --- | --- | --- |
| Alternate Leg Diagonal Bound | guage | gauge |
| Linear 3-Part Start Technique | foward | forward |
| Linear Depth Jump | asborbing | absorbing |
| Overhead Slam | medine | medicine |
| Quick Leap | exerise | exercise |
| Barbell Lunge | `li>` | Fragment absent from source |

The SHA-256 values of the compared source files are `b80817294b8850530aaedf2e515c02593b1824f763a0ff356e5c2081643e6fd0` for the USDA ZIP and `9e6e0362d6ada0ed6d9c130c56a17b938f3af96ecbbf54c67b734cb085bdde63` for the exercise JSON. The live JSON may change.

## Record the independent review

Thắng and Tá Anh should record one row per reviewed food in the team's evidence sheet. Start with the 33 meal choices and inspect at least 27 additional rows, including ingredients in the bundled portions. Flag any unverifiable price, ingredient or nutrition source instead of treating it as confirmed.

| Food and portion | Nutrient source and units | Price basis and date | Tags and ingredients | Reviewer and date | Result or correction |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

## Exercise data

Workout uses a separate [150-record JSON file](../data/exercises_seed.json) and [CSV](../data/exercises_seed.csv). The [generator](../scripts/build_exercises_seed.py) marks new or changed exercise records pending. Existing flags do not establish human review. The launcher populates an empty exercise catalog and preserves renamed entries on later starts. See [startup options](../README.md#running-the-application) and [Sprint 2 review](sprints/SPRINT_2.md#testing-and-review).
