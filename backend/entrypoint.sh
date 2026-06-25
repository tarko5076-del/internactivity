#!/bin/sh

echo "Waiting for postgres at $DB_HOST:$DB_PORT..."

while ! nc -z "$DB_HOST" "$DB_PORT"; do
  sleep 0.5
done

echo "PostgreSQL started successfully."

# Make and apply migrations
echo "Making migrations..."
python manage.py makemigrations rbac --noinput 2>/dev/null || python manage.py makemigrations --noinput
echo "Applying migrations..."
python manage.py migrate --noinput

echo "Seeding default roles, permissions, and users..."
python manage.py seed_rbac

# Start development server
echo "Starting Django development server..."
exec python manage.py runserver 0.0.0.0:8000
