export function loginFields(host,id,password){
  id=String(id??'').trim()
  if(host==='localhost:3020' && (id==='test-driver'||id==='test-student')){
    password=String(password??'').trim()
    if(!/^[a-f0-9]{24}$/.test(password)){
      throw Object.assign(new Error('Copy only the 24 characters after Password: on the '+id+' line in the open Test-Portals window. Every restart changes the password.'),{status:400})
    }
  }
  return {id,password}
}
