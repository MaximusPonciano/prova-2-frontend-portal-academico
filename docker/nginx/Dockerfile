FROM nginx:stable-alpine

RUN rm -f /etc/nginx/conf.d/default.conf

COPY ./docker/nginx/default.conf.template /etc/nginx/templates/default.conf.template
