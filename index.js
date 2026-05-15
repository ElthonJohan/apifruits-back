require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());

app.get("/food/:name", async (req, res) => {
  try {

    const food = req.params.name;

    // Buscar alimento
    const searchResponse = await axios.get(
      `https://api.nal.usda.gov/fdc/v1/foods/search`,
      {
        params: {
          api_key: process.env.API_KEY,
          query: food,
        },
      }
    );

    const foods = searchResponse.data.foods;

    if (!foods || foods.length === 0) {
      return res.status(404).json({
        message: "Alimento no encontrado",
      });
    }

    const firstFood = foods[0];

    const nutrients = firstFood.foodNutrients;

    const getNutrient = (name) => {
      const nutrient = nutrients.find(
        (n) => n.nutrientName === name
      );

      return nutrient ? nutrient.value : 0;
    };

    const result = {
      name: firstFood.description,
      protein: getNutrient("Protein"),
      fat: getNutrient("Total lipid (fat)"),
      carbs: getNutrient("Carbohydrate, by difference"),
      calories: getNutrient("Energy"),
      fiber: getNutrient("Fiber, total dietary"),
      sugar: getNutrient("Sugars, total including NLEA"),
      iron: getNutrient("Iron, Fe"),
      calcium: getNutrient("Calcium, Ca"),
      vitaminC: getNutrient("Vitamin C, total ascorbic acid"),
    };

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Error obteniendo datos",
    });
  }
});

app.get("/foods", async (req, res) => {

  try {

    const response = await axios.get(
      "https://api.nal.usda.gov/fdc/v1/foods/search",
      {
        params: {
          api_key: process.env.API_KEY,
          query: "fruit",
          pageSize: 20,
        },
      }
    );

    const foods = response.data.foods.map(food => ({
      id: food.fdcId,
      name: food.description
    }));

    res.json(foods);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Error obteniendo alimentos"
    });
  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});