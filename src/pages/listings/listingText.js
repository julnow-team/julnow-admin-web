// Text helpers for the Listings page. Pass the t function from useI18n.

// The name of a subcategory comes from our text for the code. An unknown code shows the code itself.
export function subcategoryName(code, t) {
  const key = `listings.sub.${code}`
  const text = t(key)
  return text === key ? code : text
}

// The label of one flag: "Duplicate photos", "Price +43%", "Banned phone"
export function flagText(flag, t) {
  return t(`listings.flag.${flag.type}`, { percent: flag.percentAboveAverage })
}
