export function validate(body = {}) {
  const errors = {}, data = {};
  for (const [key, label, max] of [
    ['studentName','your name',100], ['email','your email address',254],
    ['courseName','the course name',120], ['feedback','your feedback',1500]
  ]) {
    const value = body?.[key];
    data[key] = typeof value === 'string' ? value.trim() : '';
    if (!data[key]) errors[key] = 'Please enter ' + label + '.';
    else if (data[key].length > max) errors[key] = 'Use up to ' + max + ' characters.';
  }
  if (data.email && !/^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(data.email))
    errors.email = 'Enter a valid email, such as name@example.com.';
  const r = body?.rating;
  if (!['number','string'].includes(typeof r) || !/^[1-5]$/.test(String(r)))
    errors.rating = 'Choose a rating from 1 to 5.';
  else data.rating = Number(r);
  return { data, errors, valid: Object.keys(errors).length === 0 };
}
