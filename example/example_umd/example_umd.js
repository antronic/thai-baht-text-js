// Pass a finite number or base-10 numeric string to global ThaiBahtText / THBText
const samples = [
  10050,
  -250.5,
  12345678988888.50,
  // Pass numeric strings past Number.MAX_SAFE_INTEGER (9007199254740991) for exact precision
  '9007199254740993',
]

samples.forEach((amount, index) => {
  const text = index === samples.length - 1 ? THBText(amount) : ThaiBahtText(amount)
  console.log(`${amount} => ${text}`)

  const row = document.createElement('div')
  row.textContent = `${amount} = ${text}`
  document.body.appendChild(row)
})
