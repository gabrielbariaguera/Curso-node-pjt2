const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const connection = require('./database/database');

const categoriesController = require('./categories/CategoriesController');
const articlesController = require('./articles/ArticlesController');

const Article = require("./articles/Article");
const Category = require("./categories/Category");

//View engine
app.set('view engine', 'ejs');

//Static
app.use(express.static("public"));

//Body parser
app.use(bodyParser.urlencoded({extended: false}));
app.use(bodyParser.json());

//Db
connection.authenticate().then(() => {
    console.log('Conexão bem sucedida');
}).catch((error) => {
    console.log(error);
});

app.use("/", categoriesController); //Usa as rotas criadas no controller de categorias
app.use("/", articlesController);

app.get("/", (req, res) =>{
    Article.findAll({
        order: [
            ['id', 'DESC']
        ]
    }).then(articles => {
        Category.findAll().then(categories => {
            res.render('index', {articles: articles, categories: categories});
        });
    });
});

app.get("/:slug", (req, res) => {
    let slug = req.params.slug;
    Article.findOne({
        where: {
            slug: slug
        }
    }).then(article => {
        if(article != undefined){
            Category.findAll().then(categories => {
            res.render('articles', {article: article, categories: categories});
        }); 
        } else {
            res.redirect("/");
        }
    }).catch(error => {
        res.redirect("/");
        console.log(error);
    });
});

app.get("/category/:slug", (req, res) =>{
    let slug = req.params.slug;
    Category.findOne({
        where: {
            slug: slug
        },
        include: [{model: Article}]
    }).then(category => {
        if(category != undefined){
            Category.findAll().then(categories => {
                res.render("index", {articles: category.articles, categories: categories});
            });
        } else {
            res.redirect("/");
        }
    }).catch(error => {
        console.log(error);
        res.redirect("/");
    });
});

app.listen(8080, () => {
    console.log("Servidor rodando!");
});