const express = require ("express");
const fs = require ("fs");
const path = require ("path");
const bcrypt = require ("bcrypt");
const jwt = require ("jsonwebtoken");
const cors = require ("cors");

const app = express();
const port = 5001;

app.use(cors());
app.use(express.json());

//Criar uma string para renovar a chave de autenticação
const SECRET_KEY = "12345678910";

//Local ode está o arquivo do banco de dados
const localDados = path.join(__dirname, 'data/usuarios.json')
//função para ler os dados do arquivo
const consultarUsuario = () =>{
    const data = fs.readFileSync(localDados, "utf-8");
    return JSON.parse(data);
}
//função para gravar dados no arquivo
const salvarUsuario =() =>{
    fs.writeFileSync(localDados, JSON.stringify(userInfo, null, 2))
}

//rota para registrar usuário
app.post ("/register", async(req,res) =>{
    const {email, senha} = req.body;

    if(!email || !senha){
        return res.status (400).json({message: "Campos obrigatórios"})
    } 
    const users = consultarUsuario();
    if(users.find(user => user.email == email)){
        return res.status(400).json ({message: "Email já cadastrado no banco de dados"})
    }

    //criptografando a senha
    const hashSenha = await bcrypt.hash(senha,10)
    const novoUsuario = {id:Date.now,email, senha:hashSenha}
    user.push(novoUsuario);
    salvarUsuario(users)
    res.status(200).json({message: "Usuário registrado com sucesso"})
})

    //Rota do login 
    app.post("/login", async (req, res) =>{
        const {email, senha} = req.body;
        const users = consultarUsuario();
        const user = users.find(user=>user.email === email)

        if (!user){
            return res.status(400).json ({message: "Usuário/Senha inválidos"})

        }
        const senhaValida = await bcrypt.compare(senha, user.senha);
        if (!senhaValida){
            return res.status(400).json({message: "Senha inválida"})
        }

        //Autenfiicação 
        const token = jwt.sign({id:user.id,email:user.email},SECRET_KEY,{expiresIn:"10m"});
        res.json({message:"Login realizado com sucesso",token})
    })


//Executar servido na porta definida
app.listen(port,()=>{
    console.log (`server rodando http://localhost:${port}`)
})