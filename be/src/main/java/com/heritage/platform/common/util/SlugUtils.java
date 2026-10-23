package com.heritage.platform.common.util;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

public final class SlugUtils {

    private static final Pattern NONLATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]");
    private static final Pattern EDGESDHASHES = Pattern.compile("(^-|-$)");

    private SlugUtils() {
        // Utility class
    }

    public static String toSlug(String input) {
        if (input == null || input.isBlank()) {
            return "slug-" + System.currentTimeMillis();
        }

        String nowhitespace = WHITESPACE.matcher(input.trim()).replaceAll("-");
        String normalized = Normalizer.normalize(nowhitespace, Normalizer.Form.NFD);
        // Remove diacritical marks
        String slug = Pattern.compile("\\p{InCombiningDiacriticalMarks}+").matcher(normalized).replaceAll("");
        // Replace d/D barred in Vietnamese
        slug = slug.replace("đ", "d").replace("Đ", "D");
        slug = NONLATIN.matcher(slug).replaceAll("");
        slug = slug.toLowerCase(Locale.ENGLISH);
        slug = EDGESDHASHES.matcher(slug).replaceAll("");
        return slug.isEmpty() ? "item-" + System.currentTimeMillis() : slug;
    }
}
