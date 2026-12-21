# Food and exercise sources

The launcher loads [base foods](../data/vietnamese_foods.csv) and [meal portions](../data/meal_portions.json) into each teammate’s own PostgreSQL database. Git shares the catalog files. Member profiles, logs and Admin edits remain local.

## What is in the CSV?

| Seed records | Serving basis | What the source field tells you |
| --- | --- | --- |
| 60 curated dishes, products and ingredients | The serving in `portion_desc`, such as one bowl or one carton | Source labels name NIN, USDA, Open Food Facts or a manufacturer. Many labels refer to an organization without a record identifier. |
| 695 USDA-derived foods | 100 g edible portion | Each `nutrition_source` includes a FoodData Central `fdc_id`. The file includes cooked foods and mixed recipes as well as ingredients. |

Together these give **755 different names**. Read calories, protein, carbohydrates, fat and price against the **same row’s serving**. For example, the first phở bò row gives 430 kcal and 45,000 VND for a bowl of about 450 g. The USDA entry for mashed potatoes with whole milk and butter gives 113 kcal per 100 g. Prices are local demo estimates. Record a source, date and portion before using a price as a measured market value.

## From catalog portions to meals

The [portion list](../data/meal_portions.json) enables 21 base dishes and adds 39 bundled portions. Each bundle sums the price, energy, protein, carbohydrate and fat of its named components. Repeated names count twice. For example, the rice and tofu set includes two 150 g bowls of rice, tofu in tomato sauce, greens and a banana. The totals are project estimates. See [how bundle images work](#images-and-videos).

A fresh database therefore has **794 entries** and **60 eligible meal portions**, including 24 vegetarian choices. The other entries remain searchable under **Meals → Food catalog**. See [meal eligibility](../specs/003-meals-daily-goals/spec.md#functional-requirements). A vegetarian bundle requires every component to have the exact vegetarian tag. The USDA importer no longer infers vegetarian or vegan status from a food category. The ambiguous tofu dish with a shrimp paste option is excluded from these labels.

## Load the catalog on your machine

Complete [installation](../README.md#installation), then run `.\START.cmd`. The launcher migrates PostgreSQL and syncs the exercise and food catalogs. For a manual sync while the app is stopped, run `.\.venv\Scripts\python.exe manage.py seed-demo`. This command also prepares the fictional Member fixture. Repeating the import keeps Admin edits, archived entries and renamed source rows.

To inspect the first five active whole meals while the app is running, use PowerShell.

```powershell
$foods = Invoke-RestMethod 'http://127.0.0.1:8013/api/foods?is_meal=true&limit=5'
$foods | Select-Object name, portion_desc, calories, price_vnd | Format-Table
```

The catalog API returns up to 200 items per page. Use `offset=200&limit=200` for the next page. The browser displays 12 at a time.

For automated checks use the [test command and database guard](../README.md#development-and-testing).

## How the data is prepared

| Stage | Input and output | Who needs this? |
| --- | --- | --- |
| Refresh USDA entries | [import_usda_foods.py](../scripts/import_usda_foods.py) joins `food.csv` and `food_nutrient.csv` by `fdc_id`, selects four nutrient IDs (1008, 1003, 1005, 1004), assigns tags/estimated prices and appends new names to the project CSV. The script currently sets the raw input folder in code. | The person refreshing the dataset. Other members can use the committed CSV directly. |
| Review a row | Check its identity, serving, units, preparation, dietary tags, price context and traceable source. In Excel choose **Data → From Text/CSV** and UTF-8 to read Vietnamese names. | Thắng and the assigned data reviewer. |
| Seed PostgreSQL | [seed_foods.py](../apps/api/nutrition/seed_foods.py) identifies a sample by its original name. The first sync adopts matching legacy rows, updates eligibility and removes unreliable dietary tags. Further imports skip linked rows. | Anyone running the application. |

## Source comparison

The following automated comparison used application `a9d2a5f` and public source files retrieved on 19 December 2026. See [Food checks and Exercise checks](overall/GROUP_13_PLAN.xlsx) for the individual records. Yellow fields are for dated human findings.

- [USDA SR Legacy CSV](https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_sr_legacy_food_csv_2018-04.zip). Join by FDC ID against food.csv and food_nutrient.csv. All 695 USDA rows match the name and nutrient codes 1008, 1003, 1005 and 1004 for energy, protein, carbohydrate and fat. This check does not verify prices or local recipe equivalence.
- All 60 curated rows contain a serving, nonnegative nutrient values and a positive estimated price. Of those, 43 give only the general NIN organization label. Record the precise edition, page or manufacturer record for each. WBS 3.2 specifies 60 dishes. The expanded catalog at `4c39bdc` provides 21 single dishes and 39 combined portions. The 27 added sets use existing servings for nine breakfast options and 18 lunch or dinner options. Review their components and prices separately.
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

## Images and videos

- **Catalog photos.** Of 755 CSV records, 754 have a Wikimedia URL and one has none. [Commit 8c1835c](https://github.com/DozenBro/group13-smart-nutrition-fitness/commit/8c1835c) added the links. Different foods can share a photo. A photo alone cannot establish the ingredients, portion or dietary label.
- **Combined meals.** The seed copies the first component’s image URL. For bundles with a recognized first ingredient, [MealArt](../apps/web/src/features/nutrition/MealArt.jsx) draws local SVG illustrations when the original ingredient link is present or missing. A replacement photo supplied by an editor can take precedence. [FoodImage](../apps/web/src/features/nutrition/FoodImage.jsx) displays a generic illustration if an ordinary photo fails.
- **Exercise media.** Open the [exercise seed](../data/exercises_seed.json) to trace the source and video URL. Before presenting, check that the clip plays and matches the movement. Remote images and video need a connection. Individual copyright and attribution terms have not been audited.

## Record the independent review

Hưng reviewed both catalogs on 20 December 2026. The team lead reported an overall pass for each. The [verification record](TRACEABILITY.md#submission-review) distinguishes these results from automated checks of each record. The following checklist describes the review procedure for future updates.

Use **Food checks** and **Exercise checks** in the [workbook](overall/GROUP_13_PLAN.xlsx). Record who checked each entry, when, the original reference, findings and corrections.

| Review | Assignment | Evidence to record |
| --- | --- | --- |
| Food | [S3-02 · T308](../specs/003-meals-daily-goals/tasks.md#s3-02-food-api-schema-and-seed) | Review the curated records and the 39 derived portions separately. Check serving, nutrients, ingredients, tags, dated price and source. Flag any uncertainty. |
| Exercise | [S2-03 · T208](../specs/002-workout/tasks.md#s2-03-admin-catalog-and-exercise-review) | Apply [SC-203](../specs/002-workout/spec.md#success-criteria) to the [exercise CSV](../data/exercises_seed.csv). Check instructions, suitability, tags and linked media. |

The launcher fills an empty exercise catalog. Later runs preserve renamed exercises. The [generator](../scripts/build_exercises_seed.py) defaults to pending for new records. See [startup options](demo/DEMO.md#demo-accounts-and-data).
