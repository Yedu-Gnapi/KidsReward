FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
RUN npm install ajv@^8.11.0 ajv-keywords@^5.1.0 --legacy-peer-deps
COPY . .
ARG REACT_APP_API_URL
ARG REACT_APP_FACE_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV REACT_APP_FACE_URL=$REACT_APP_FACE_URL
ENV CI=false
ENV GENERATE_SOURCEMAP=false
RUN npm run build

FROM node:18-alpine
RUN npm install -g serve
WORKDIR /app
COPY --from=build /app/build ./build
EXPOSE 3010
CMD ["serve", "-s", "build", "-l", "3010"]
