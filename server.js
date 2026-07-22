require("dotenv").config()

const app = require("./app")
const sequelize = require("./config/database")

const PORT = 3001

sequelize.sync({ alter: true })
    .then(() => {
        console.log("Tabelas sincronizadas com sucesso!")

        app.listen(PORT, () => {
            console.log(`Microserviço rodando na porta ${PORT}`)
        })
    })
    .catch((err) => {
        console.error("Erro ao sincronizar o banco:", err)
    })