## NODE.JS

- Node 16.x || 18.x

## USING YARN (Recommend)

- yarn install
- yarn start

## USING NPM

- npm i OR npm i --legacy-peer-deps
- npm start

## Configure API base URL (Login)

This app expects `REACT_APP_HOST_API` for backend calls (login + dashboard APIs).

- Copy `env.example` to `.env` (create it manually)
- Set: `REACT_APP_HOST_API=http://localhost:5000`