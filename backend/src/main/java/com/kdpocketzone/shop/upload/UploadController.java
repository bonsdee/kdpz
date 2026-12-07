package com.kdpocketzone.shop.upload;

import com.kdpocketzone.shop.common.ApiException;
import com.kdpocketzone.shop.config.AppProperties;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

/** Admin uploads product photos here; they are served back from /uploads/... */
@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {

    private static final Map<String, String> ALLOWED = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif");

    private final Path dir;

    public UploadController(AppProperties props) throws IOException {
        this.dir = Path.of(props.uploadDir()).toAbsolutePath().normalize();
        Files.createDirectories(dir);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) throw ApiException.badRequest("Choose an image to upload");
        String ext = ALLOWED.get(file.getContentType());
        if (ext == null) throw ApiException.badRequest("Use a JPG, PNG, WEBP or GIF image");
        if (!looksLikeImage(file)) throw ApiException.badRequest("That file doesn't look like an image");

        String name = UUID.randomUUID() + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, dir.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        }
        return Map.of("url", "/uploads/" + name);
    }

    /** Checks the first bytes so a renamed non-image can't be stored. */
    private static boolean looksLikeImage(MultipartFile file) throws IOException {
        byte[] h = new byte[12];
        try (InputStream in = file.getInputStream()) {
            if (in.read(h) < 12) return false;
        }
        boolean jpg = (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8;
        boolean png = (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
        boolean gif = h[0] == 'G' && h[1] == 'I' && h[2] == 'F';
        boolean webp = h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F' && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
        return jpg || png || gif || webp;
    }
}
