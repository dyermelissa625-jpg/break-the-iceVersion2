import random
import lyricsgenius

#get random word from word_bank table

genius = lyricsgenius.Genius("YOUR_ACCESS_TOKEN")

score = 0
skip_used = False

for i in range(5):
    word = random.choice(word_bank)
    print(f"\nRound {i+1}: Word -> {word}")

    user_input = input("Enter a song (or skip): ")

    if user_input.lower() == "skip":
        if not skip_used:
            skip_used = True
            print("Skipped")
            continue
        else:
            print("Skip already used")
            user_input = input("Enter a song: ")

    try:
        song = genius.search_song(user_input)

        if song and word in song.lyrics.lower():
            print("Correct (+10)")
            score += 10
        else:
            print("Incorrect")

    except:
        print("Error fetching song")

print(f"\nFinal Score: {score}")

