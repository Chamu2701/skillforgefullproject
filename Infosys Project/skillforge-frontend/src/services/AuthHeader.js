// export default function authHeader() {
//   const user = JSON.parse(localStorage.getItem('user'));

//   if (user && user.accessToken) {
//     // For Spring Boot backends, use 'Authorization: Bearer ...'
//     return { Authorization: 'Bearer ' + user.accessToken };
//   } else {
//     return {};
//   }
// }
export default function authHeader() {
  // Retrieve user object from localStorage
  const user = JSON.parse(localStorage.getItem('user'));

  // Check if user exists and has a valid accessToken
  if (user && user.accessToken) {
    // Return the Authorization header with the Bearer prefix
    // This must match the format expected by your Spring Boot Security filter
    return { Authorization: 'Bearer ' + user.accessToken };
  } else {
    // Return empty object if no user/token is found
    return {};
  }
}