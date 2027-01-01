/**
 * Max scrape shape — merchant category names. A transaction row carries only
 * a numeric `categoryId`; Max publishes the names in a public, login-free list:
 * GET https://www.max.co.il/api/contents/getCategories → result[] {id, name}.
 *
 * The list is kept here instead of fetched on every run: it is short and
 * site-wide, and a category is an annotation, so reading it must not add a
 * call that can fail an otherwise good scrape. An id missing from the list
 * leaves the row without a category; compare with the URL above to update it.
 */

/** Category names by `categoryId`, as Max published them on 2027-01-01. */
const MAX_CATEGORY_NAMES: ReadonlyMap<unknown, string> = new Map([
  [1, 'ביטוח'],
  [2, 'דלק, חשמל וגז'],
  [3, 'אופנה'],
  [4, 'עיצוב הבית'],
  [5, 'טיסות ותיירות'],
  [6, 'חשמל ומחשבים'],
  [7, 'מזון וצריכה'],
  [8, 'ספרים ודפוס'],
  [9, 'פנאי, בידור וספורט'],
  [10, 'תחבורה ורכבים'],
  [11, 'עירייה וממשלה'],
  [12, 'רפואה ובתי מרקחת'],
  [13, 'שירותי תקשורת'],
  [14, 'שונות'],
  [15, 'מוצרי אשראי m_a_x'],
  [16, 'משיכת מזומן'],
  [17, 'העברת כספים'],
  [18, 'חיות מחמד'],
  [19, 'קוסמטיקה וטיפוח'],
  [20, 'מסעדות, קפה וברים'],
  [21, 'מט"ח'],
  [22, 'מוצרי m_a_x'],
]);

/**
 * Add the category name to a row, under the `CategoryDescription` field the
 * Data Mapper already reads as a category. The bank's own fields are kept.
 * @param row - Raw transaction row.
 * @returns The row with its category name, or unchanged when the id is unknown.
 */
export default function withCategoryName(row: object): object {
  const { categoryId } = row as { readonly categoryId?: unknown };
  const name = MAX_CATEGORY_NAMES.get(categoryId);
  return name === undefined ? row : { ...row, CategoryDescription: name };
}
